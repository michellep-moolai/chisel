import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/AuthService";
import { useToast } from "@/components/ui/use-toast";
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await authService.login(email, password);
      console.log("Login successful:", data);

      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user_role", data.role);
      localStorage.setItem("user_id", data.user_id.toString());
      localStorage.setItem("permissions", JSON.stringify(data.permissions));

      toast({
        title: "Login Successful",
        description: `Welcome back, ${data.role}!`,
      });

      // Route based on role
      switch (data.role) {
        case "admin":
        case "controller":
          navigate("/admin");
          break;
        case "evaluator":
        case "super_evaluator":
          navigate("/evaluator");
          break;
        case "student":
          navigate("/student");
          break;
        default:
          navigate("/");
      }
    } catch (err: any) {
      console.error("Login error:", err);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: err.message || "Please check your credentials and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Performance Management System
          </h1>
          <p className="text-muted-foreground">Sign in to your account</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Enter your email and password to access the portal</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="flex justify-center w-full">
                <GoogleOAuthProvider clientId="135915491444-ngtev4bc6uuu3btpn5kej0fmgugg5i0p.apps.googleusercontent.com">
                  <GoogleLogin
                    onSuccess={async (credentialResponse) => {
                      if (credentialResponse.credential) {
                        try {
                          const data = await authService.googleLogin(credentialResponse.credential);
                          // Handle successful login (same logic as handleLogin)
                          localStorage.setItem("access_token", data.access_token);
                          localStorage.setItem("user_role", data.role);
                          localStorage.setItem("user_id", data.user_id.toString());
                          localStorage.setItem("permissions", JSON.stringify(data.permissions));

                          toast({
                            title: "Login Successful",
                            description: `Welcome back, ${data.role}!`,
                          });

                          switch (data.role) {
                            case "admin":
                            case "controller":
                              navigate("/admin");
                              break;
                            case "evaluator":
                            case "super_evaluator":
                              navigate("/evaluator");
                              break;
                            case "student":
                              navigate("/student");
                              break;
                            default:
                              navigate("/");
                          }
                        } catch (err: any) {
                          toast({
                            variant: "destructive",
                            title: "Google Login Failed",
                            description: err.message || "Failed to authenticate with Google.",
                          });
                        }
                      }
                    }}
                    onError={() => {
                      toast({
                        variant: "destructive",
                        title: "Google Login Failed",
                        description: "Google Sign-In was unsuccessful.",
                      });
                    }}
                    useOneTap
                  />
                </GoogleOAuthProvider>
              </div>

            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
