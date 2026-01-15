import asyncio
import asyncpg
import os

async def main():
    try:
        conn = await asyncpg.connect("postgresql://localhost:5432/student_eval_db")
        print("--- Users (SSO Persistence Check) ---")
        users = await conn.fetch("SELECT id, email, role_id FROM users")
        if not users:
            print("No users found.")
        for u in users:
            print(f"ID: {u['id']}, Email: {u['email']}")
        
        print("\n--- Students (Batch Management Check) ---")
        # Fetch students as the API does
        students = await conn.fetch("""
            SELECT u.id, u.email
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE r.name = 'student'
        """)
        print(f"Total Students found: {len(students)}")
        for s in students[:5]:
            print(f" - {s['email']}")
        if len(students) > 5:
            print("...")

        await conn.close()
    except Exception as e:
        print(f"Error connecting to DB: {e}")

if __name__ == "__main__":
    asyncio.run(main())
