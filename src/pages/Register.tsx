import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { authService } from "@/services/AuthService";

const Register = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Public registration is ALWAYS for students
            const data = await authService.register(email, password, "student");
            console.log("Registration successful:", data);

            // Auto-login after registration
            localStorage.setItem("access_token", data.access_token);
            localStorage.setItem("user_role", data.role);
            localStorage.setItem("user_id", data.user_id.toString());
            localStorage.setItem("permissions", JSON.stringify(data.permissions));

            toast({
                title: "Registration Successful",
                description: `Welcome to the Student Portal!`,
            });

            navigate("/student");

        } catch (err: any) {
            toast({
                variant: "destructive",
                title: "Registration Failed",
                description: err.message || "Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <div className="w-full max-w-md">
                <Card>
                    <CardHeader>
                        <CardTitle>Create Student Account</CardTitle>
                        <CardDescription>Enter your details to register</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleRegister} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            {/* Role selection removed - Students only */}
                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? "Creating Account..." : "Register"}
                            </Button>
                            <div className="text-center text-sm">
                                Already have an account?{" "}
                                <Link to="/" className="text-primary hover:underline">
                                    Login
                                </Link>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Register;
