const API_URL = "http://localhost:8081";

export interface LoginResponse {
    access_token: string;
    token_type: string;
    role: string;
    user_id: number;
    permissions: string[];
}

export const authService = {
    async login(email: string, password: string): Promise<LoginResponse> {
        const response = await fetch('http://localhost:8081/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Login failed');
        }

        return response.json();
    },

    async googleLogin(token: string): Promise<LoginResponse> {
        const response = await fetch(`${API_URL}/auth/google`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ token }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || "Google login failed");
        }

        return response.json();
    },

    async register(email: string, password: string, role: string): Promise<LoginResponse> {
        const response = await fetch('http://localhost:8081/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password, role }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Registration failed');
        }

        return response.json();
    },

    logout() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_role');
        localStorage.removeItem('user_id');
        localStorage.removeItem('permissions');
    },

    isAuthenticated(): boolean {
        return !!localStorage.getItem('access_token');
    },

    getRole(): string | null {
        return localStorage.getItem('user_role');
    }
};
