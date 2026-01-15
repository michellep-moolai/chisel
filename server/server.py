import asyncio
import json
import os
import hashlib
from datetime import datetime, timedelta
from typing import Optional, List

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncpg
import websockets
from jose import JWTError, jwt
from passlib.context import CryptContext

# --- Configuration ---
DB_DSN = os.getenv("DATABASE_URL", "postgresql://localhost:5432/student_eval_db")
CONTROLLER_WS_URL = os.getenv("CONTROLLER_WS_URL", "wss://moolaicontroller.westus2.cloudapp.azure.com/ws")
ORCHESTRATOR_ID = os.getenv("ORCHESTRATOR_ID", "Chisel")
ORG_NAME = os.getenv("ORG_NAME", "Chisel Orchestrator")
HEARTBEAT_INTERVAL_SEC = int(os.getenv("HEARTBEAT_INTERVAL_SEC", "30"))
SECRET_KEY = os.getenv("SECRET_KEY", "super-secret-key-change-this-in-prod")
ALGORITHM = "HS256" # Using HS256 for simplicity initially, can upgrade to EdDSA
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# --- App Setup ---
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# --- Global State ---
db_pool = None
controller_connection = None
connected_clients = set()

# --- Models ---
class UserLogin(BaseModel):
    email: str
    password: str

class UserRegister(BaseModel):
    email: str
    password: Optional[str] = None
    role: str
    batch_id: Optional[int] = None

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int
    permissions: List[str]

# ... (existing code) ...

@app.post("/auth/register", response_model=Token)
async def register(user_register: UserRegister):
    raise HTTPException(status_code=403, detail="Public registration is disabled. Please contact your evaluator.")
    pool = await get_db_pool()
    if not pool:
        raise HTTPException(status_code=500, detail="Database not available")

    # Hash password
    hashed_password = pwd_context.hash(user_register.password)

    async with pool.acquire() as conn:
        # Check if user exists
        existing_user = await conn.fetchrow("SELECT id FROM users WHERE email = $1", user_register.email)
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")

        # FORCE ROLE TO STUDENT FOR PUBLIC REGISTRATION
        role_name = "student"
        
        # Get role ID
        role_row = await conn.fetchrow("SELECT id FROM roles WHERE name = $1", role_name)
        if not role_row:
            raise HTTPException(status_code=500, detail="Student role configuration missing")
        
        role_id = role_row['id']

        # Insert user
        try:
            user_id = await conn.fetchval("""
                INSERT INTO users (email, password_hash, role_id)
                VALUES ($1, $2, $3)
                RETURNING id
            """, user_register.email, hashed_password, role_id)
        except Exception as e:
            print(f"Registration error: {e}")
            raise HTTPException(status_code=500, detail="Failed to create user")

        # Fetch permissions for the new user's role
        perms = await conn.fetch("""
            SELECT p.name 
            FROM permissions p
            JOIN role_permissions rp ON p.id = rp.permission_id
            WHERE rp.role_id = $1
        """, role_id)
        permission_list = [p['name'] for p in perms]

        # Create token
        access_token = create_access_token(
            data={"sub": user_register.email, "role": role_name, "user_id": user_id}
        )

        return {
            "access_token": access_token,
            "token_type": "bearer",
            "role": role_name,
            "user_id": user_id,
            "permissions": permission_list
        }

# --- Database Utils ---
async def get_db_pool():
    global db_pool
    if not db_pool:
        try:
            db_pool = await asyncpg.create_pool(DB_DSN)
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Database connection pool created.")
        except Exception as e:
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Failed to connect to database: {e}")
    return db_pool

# --- Auth Utils ---
def verify_password(plain_password, hashed_password):
    if not hashed_password:
        return False
    
    # Strip whitespace just in case
    hp = hashed_password.strip()
    
    # Check for SHA256 (64 chars)
    if len(hp) == 64:
        valid = hashlib.sha256(plain_password.encode()).hexdigest() == hp
        print(f"SHA256 Check: {valid}")
        return valid
        
    try:
        return pwd_context.verify(plain_password, hp)
    except Exception as e:
        print(f"Password Verify Error: {e}")
        # Fallback to simple comparison for testing if needed (CAUTION)
        return False

def create_access_token(data: dict):
    to_encode = data.copy()
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# --- Controller Logic ---
async def maintain_controller_connection():
    global controller_connection
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Attempting to connect to Controller at {CONTROLLER_WS_URL}...")
    
    while True:
        try:
            async with websockets.connect(CONTROLLER_WS_URL) as websocket:
                controller_connection = websocket
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Connected to Controller.")
                
                # Handshake
                handshake_msg = {
                    "type": "handshake",
                    "service": "orchestrator",
                    "data": {
                        "orchestrator_id": ORCHESTRATOR_ID,
                        "metadata": {
                            "name": ORG_NAME,
                            "location": "Production Server",
                            "version": "1.0.0",
                            "hostname": "chisel-prod",
                            "ssl_enabled": True
                        }
                    },
                    "timestamp": datetime.now().isoformat()
                }
                await websocket.send(json.dumps(handshake_msg))
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Handshake sent to Controller.")

                # Heartbeat Task
                heartbeat_task = asyncio.create_task(send_controller_heartbeat(websocket))

                try:
                    async for message in websocket:
                        print(f"[{datetime.now().strftime('%H:%M:%S')}] Message from Controller: {message}")
                        # Handle controller commands (e.g., start evaluation)
                        try:
                            msg_data = json.loads(message)
                            if msg_data.get("type") == "LLM_EVALUATION_START":
                                # Broadcast to connected frontend clients
                                for client in connected_clients:
                                    await client.send_text(message)
                        except:
                            pass
                finally:
                    heartbeat_task.cancel()
                    
        except Exception as e:
            controller_connection = None
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Controller connection lost/failed: {e}. Retrying in {HEARTBEAT_INTERVAL_SEC}s...")
            await asyncio.sleep(HEARTBEAT_INTERVAL_SEC)

async def send_controller_heartbeat(ws):
    try:
        while True:
            await asyncio.sleep(30)
            heartbeat_msg = {
                "type": "i_am_alive",
                "timestamp": datetime.now().isoformat()
            }
            await ws.send(json.dumps(heartbeat_msg))
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Sent 'i_am_alive' to Controller")
    except Exception:
        pass

from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

class GoogleLogin(BaseModel):
    token: str

@app.post("/auth/google", response_model=Token)
async def google_login(login_data: GoogleLogin):
    try:
        # Verify Google Token
        idinfo = id_token.verify_oauth2_token(
            login_data.token, 
            google_requests.Request(), 
            "135915491444-ngtev4bc6uuu3btpn5kej0fmgugg5i0p.apps.googleusercontent.com",
            clock_skew_in_seconds=600
        )
        
        email = idinfo['email']
        
        pool = await get_db_pool()
        if not pool:
            raise HTTPException(status_code=500, detail="Database not available")

        async with pool.acquire() as conn:
            # Check if user exists
            row = await conn.fetchrow("""
                SELECT u.id, r.name as role_name, u.failed_attempts, u.locked_until
                FROM users u
                JOIN roles r ON u.role_id = r.id
                WHERE u.email = $1
            """, email)

            if not row:
                raise HTTPException(status_code=403, detail="Account not found. Please contact your evaluator to create an account.")
            else:
                # Check lockout (optional for SSO, but good practice)
                # if row['locked_until'] and row['locked_until'] > datetime.now():
                #     raise HTTPException(status_code=403, detail="Account locked.")
                pass

            # Fetch permissions
            perms = await conn.fetch("""
                SELECT p.name 
                FROM permissions p
                JOIN role_permissions rp ON p.id = rp.permission_id
                JOIN roles r ON rp.role_id = r.id
                WHERE r.name = $1
            """, row['role_name'])
            permission_list = [p['name'] for p in perms]

            access_token = create_access_token(
                data={"sub": email, "role": row['role_name'], "user_id": row['id']}
            )

            return {
                "access_token": access_token,
                "token_type": "bearer",
                "role": row['role_name'],
                "user_id": row['id'],
                "permissions": permission_list
            }

    except ValueError as e:
        print(f"Google Token Verification Error: {e}")
        raise HTTPException(status_code=401, detail=f"Invalid Google Token: {str(e)}")
    except Exception as e:
        print(f"Google Login Error: {e}")
        raise HTTPException(status_code=500, detail="Login failed")

# --- Batch Management Endpoints ---

class BatchCreate(BaseModel):
    name: str
    start_date: str
    description: Optional[str] = None

class BatchStudentAdd(BaseModel):
    student_ids: List[int]

class BulkStudentCreate(BaseModel):
    emails: List[str]
    batch_id: Optional[int] = None

@app.get("/api/batches")
async def get_batches(token: str = Depends(oauth2_scheme)):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        batches = await conn.fetch("""
            SELECT b.id, b.name, b.start_date, b.status, COUNT(bs.student_id) as student_count
            FROM batches b
            LEFT JOIN batch_students bs ON b.id = bs.batch_id
            GROUP BY b.id
            ORDER BY b.created_at DESC
        """)
        return [
            {
                "id": str(b['id']),
                "name": b['name'],
                "startDate": b['start_date'].isoformat() if b['start_date'] else None,
                "status": b['status'],
                "students": b['student_count']
            }
            for b in batches
        ]

@app.post("/api/batches")
async def create_batch(batch: BatchCreate, token: str = Depends(oauth2_scheme)):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        try:
            batch_id = await conn.fetchval("""
                INSERT INTO batches (name, start_date, description)
                VALUES ($1, $2, $3)
                RETURNING id
            """, batch.name, datetime.strptime(batch.start_date, "%Y-%m-%d").date(), batch.description)
            return {"status": "success", "id": batch_id}
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/students")
async def get_all_students(token: str = Depends(oauth2_scheme)):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        students = await conn.fetch("""
            SELECT u.id, u.email
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE r.name = 'student'
            ORDER BY u.email
        """)
        return [
            {"id": s['id'], "email": s['email'], "name": s['email'].split('@')[0]} # Simple name derivation
            for s in students
        ]

@app.get("/api/batches/{batch_id}/students")
async def get_batch_students(batch_id: int, token: str = Depends(oauth2_scheme)):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        students = await conn.fetch("""
            SELECT u.id, u.email
            FROM users u
            JOIN batch_students bs ON u.id = bs.student_id
            WHERE bs.batch_id = $1
        """, batch_id)
        return [
            {"id": s['id'], "email": s['email'], "name": s['email'].split('@')[0], "status": "Active"}
            for s in students
        ]

@app.post("/api/batches/{batch_id}/students")
async def add_students_to_batch(batch_id: int, data: BatchStudentAdd, token: str = Depends(oauth2_scheme)):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        try:
            # Bulk insert
            args = [(batch_id, sid) for sid in data.student_ids]
            await conn.executemany("""
                INSERT INTO batch_students (batch_id, student_id)
                VALUES ($1, $2)
                ON CONFLICT DO NOTHING
            """, args)
            return {"status": "success"}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/students")
async def create_student(data: UserRegister, token: str = Depends(oauth2_scheme)):
    pool = await get_db_pool()
    if not pool:
        raise HTTPException(status_code=500, detail="Database not available")

    async with pool.acquire() as conn:
        # Check if user exists
        existing_user = await conn.fetchrow("SELECT id FROM users WHERE email = $1", data.email)
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")

        role_name = "student"
        role_row = await conn.fetchrow("SELECT id FROM roles WHERE name = $1", role_name)
        role_id = role_row['id']

        # Dummy password for SSO users
        dummy_password = hashlib.sha256(os.urandom(16)).hexdigest()
        
        try:
            user_id = await conn.fetchval("""
                INSERT INTO users (email, password_hash, role_id)
                VALUES ($1, $2, $3)
                RETURNING id
            """, data.email, dummy_password, role_id)
            
            if data.batch_id:
                await conn.execute("""
                    INSERT INTO batch_students (batch_id, student_id)
                    VALUES ($1, $2)
                    ON CONFLICT DO NOTHING
                """, data.batch_id, user_id)
                
            return {"status": "success", "user_id": user_id}
        except Exception as e:
            print(f"Student creation error: {e}")
            raise HTTPException(status_code=500, detail="Failed to create student")

@app.post("/api/students/bulk")
async def bulk_create_students(data: BulkStudentCreate, token: str = Depends(oauth2_scheme)):
    pool = await get_db_pool()
    if not pool:
        raise HTTPException(status_code=500, detail="Database not available")

    async with pool.acquire() as conn:
        role_row = await conn.fetchrow("SELECT id FROM roles WHERE name = 'student'")
        role_id = role_row['id']
        
        created_count = 0
        errors = []
        
        for email in data.emails:
            try:
                # Check if exists
                exists = await conn.fetchval("SELECT id FROM users WHERE email = $1", email)
                if exists:
                    user_id = exists
                else:
                    dummy_password = hashlib.sha256(os.urandom(16)).hexdigest()
                    user_id = await conn.fetchval("""
                        INSERT INTO users (email, password_hash, role_id)
                        VALUES ($1, $2, $3)
                        RETURNING id
                    """, email, dummy_password, role_id)
                    created_count += 1
                
                if data.batch_id:
                    await conn.execute("""
                        INSERT INTO batch_students (batch_id, student_id)
                        VALUES ($1, $2)
                        ON CONFLICT DO NOTHING
                    """, data.batch_id, user_id)
            except Exception as e:
                errors.append({"email": email, "error": str(e)})
        
        return {"status": "success", "created": created_count, "errors": errors}

@app.get("/api/evaluators")
async def get_evaluators(token: str = Depends(oauth2_scheme)):
    pool = await get_db_pool()
    async with pool.acquire() as conn:
        evaluators = await conn.fetch("""
            SELECT u.id, u.email, r.name as role_name
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE r.name IN ('evaluator', 'super_evaluator')
            ORDER BY u.email
        """)
        return [
            {"id": e['id'], "email": e['email'], "name": e['email'].split('@')[0], "status": "Active"}
            for e in evaluators
        ]

@app.post("/api/evaluators")
async def create_evaluator(user_register: UserRegister, token: str = Depends(oauth2_scheme)):
    pool = await get_db_pool()
    if not pool:
        raise HTTPException(status_code=500, detail="Database not available")

    # Use provided password or generate dummy for SSO
    if user_register.password:
        hashed_password = pwd_context.hash(user_register.password)
    else:
        hashed_password = hashlib.sha256(os.urandom(16)).hexdigest()

    async with pool.acquire() as conn:
        # Check if user exists
        existing_user = await conn.fetchrow("SELECT id FROM users WHERE email = $1", user_register.email)
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")

        # Force role to 'evaluator'
        role_name = "evaluator"
        
        role_row = await conn.fetchrow("SELECT id FROM roles WHERE name = $1", role_name)
        if not role_row:
            raise HTTPException(status_code=500, detail="Evaluator role configuration missing")
        
        role_id = role_row['id']

        try:
            user_id = await conn.fetchval("""
                INSERT INTO users (email, password_hash, role_id)
                VALUES ($1, $2, $3)
                RETURNING id
            """, user_register.email, hashed_password, role_id)
            return {"status": "success", "user_id": user_id, "message": "Evaluator created successfully"}
        except Exception as e:
            print(f"Creation error: {e}")
            raise HTTPException(status_code=500, detail="Failed to create evaluator")

@app.post("/auth/login", response_model=Token)
async def login(user_login: UserLogin):
    pool = await get_db_pool()
    if not pool:
        raise HTTPException(status_code=500, detail="Database not available")

    async with pool.acquire() as conn:
        # Fetch user
        row = await conn.fetchrow("""
            SELECT u.id, u.password_hash, r.name as role_name, u.failed_attempts, u.locked_until
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.email = $1
        """, user_login.email)

        if not row:
             # Don't reveal user existence
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # Check if locked
        # if row['locked_until'] and row['locked_until'] > datetime.now():
        #     raise HTTPException(
        #         status_code=status.HTTP_403_FORBIDDEN,
        #         detail="Account locked due to too many failed attempts. Try again later."
        #     )

        if not verify_password(user_login.password, row['password_hash']):
            # Increment failed attempts
            # new_attempts = (row['failed_attempts'] or 0) + 1
            # if new_attempts >= 3:
            #     # Lock for 15 minutes
            #     lock_time = datetime.now() + timedelta(minutes=15)
            #     await conn.execute("UPDATE users SET failed_attempts = $1, locked_until = $2 WHERE id = $3", new_attempts, lock_time, row['id'])
            #     raise HTTPException(
            #         status_code=status.HTTP_403_FORBIDDEN,
            #         detail="Account locked due to too many failed attempts. Try again later."
            #     )
            # else:
            #     await conn.execute("UPDATE users SET failed_attempts = $1 WHERE id = $2", new_attempts, row['id'])
            #     remaining = 3 - new_attempts
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Reset failed attempts on success
        if row['failed_attempts'] > 0 or row['locked_until']:
            await conn.execute("UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = $1", row['id'])

        # Fetch permissions
        perms = await conn.fetch("""
            SELECT p.name 
            FROM permissions p
            JOIN role_permissions rp ON p.id = rp.permission_id
            JOIN roles r ON rp.role_id = r.id
            WHERE r.name = $1
        """, row['role_name'])
        permission_list = [p['name'] for p in perms]

        access_token = create_access_token(
            data={"sub": user_login.email, "role": row['role_name'], "user_id": row['id']}
        )

        return {
            "access_token": access_token,
            "token_type": "bearer",
            "role": row['role_name'],
            "user_id": row['id'],
            "permissions": permission_list
        }

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.add(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Handle messages from frontend if needed
            # For now, just echo or log
            print(f"Received from client: {data}")
            
            # If it's an evaluation start from frontend (for testing), forward to controller
            try:
                msg = json.loads(data)
                if msg.get("type") == "LLM_EVALUATION_START" and controller_connection:
                    await controller_connection.send(data)
            except:
                pass
                
    except WebSocketDisconnect:
        connected_clients.remove(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8081)
