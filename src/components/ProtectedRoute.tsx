import { Navigate, useLocation } from "react-router-dom";

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
    const location = useLocation();
    const userRole = localStorage.getItem("user_role");
    const isAuthenticated = !!localStorage.getItem("access_token");

    if (!isAuthenticated || !userRole) {
        // Not logged in, redirect to login page with state to redirect back after login
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(userRole)) {
        // Logged in but not authorized for this route
        // Redirect to their appropriate dashboard based on their role
        if (userRole === "admin") return <Navigate to="/admin" replace />;
        if (userRole === "evaluator") return <Navigate to="/evaluator" replace />;
        if (userRole === "student") return <Navigate to="/student" replace />;

        // Fallback
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
