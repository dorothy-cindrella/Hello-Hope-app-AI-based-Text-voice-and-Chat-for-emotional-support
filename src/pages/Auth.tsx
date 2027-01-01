
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Heart, Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isLogin) {
        /* ================= ADMIN LOGIN CHECK ================= */

        if (
          email.trim().toLowerCase() === "psychologist@gmail.com" &&
          password === "hellohope123"
        ) {
          navigate("/admin-dashboard");

          toast({
            title: "Welcome Doctor!",
            description: "Admin login successful",
          });

          return;
        }

        /* ================= NORMAL USER LOGIN ================= */

        const result = await login(email, password);

        if (result?.error || !result.user) {
          toast({
            title: "Login failed",
            description: result?.error || "Invalid credentials",
            variant: "destructive",
          });

          return;
        }

        const loggedInUser = result.user;

        // Store demo user information
        localStorage.setItem("user_id", String(loggedInUser.id));

        localStorage.setItem(
          "profile_completed",
          String(loggedInUser.profile_completed)
        );

        /* ================= DEMO REDIRECT LOGIC ================= */

        if (!loggedInUser.profile_completed) {
          navigate("/profile-setup");
        } else {
          // Demo login: no backend assessment request required
          localStorage.setItem("adss_completed", "true");
          navigate("/home");
        }

        toast({
          title: "Welcome back!",
          description: "Login successful",
        });

      } else {
        /* ================= SIGNUP ================= */

        if (password !== confirmPassword) {
          toast({
            title: "Password mismatch",
            description: "Passwords do not match",
            variant: "destructive",
          });

          return;
        }

        const result = await signup(
          fullName.trim(),
          email,
          password
        );

        if (result?.error) {
          toast({
            title: "Signup failed",
            description: result.error,
            variant: "destructive",
          });

          return;
        }

        toast({
          title: "Account created!",
          description: "Please log in to continue",
        });

        setIsLogin(true);
        setFullName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
      }

    } catch (error) {
      console.error("Authentication error:", error);

      toast({
        title: "Server error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-calm flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full gradient-hope mb-4">
            <Heart className="w-8 h-8 text-primary-foreground" />
          </div>

          <h1 className="text-3xl font-bold">Hello Hope</h1>

          <p className="text-muted-foreground mt-2">
            Your companion for mental wellness
          </p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle>
              {isLogin ? "Welcome Back" : "Create Account"}
            </CardTitle>

            <CardDescription>
              {isLogin
                ? "Sign in to continue"
                : "Register to start your journey"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">

              {!isLogin && (
                <div className="space-y-2">
                  <Label>Full Name</Label>

                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Email</Label>

                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Password</Label>

                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <Label>Confirm Password</Label>

                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" />
                ) : isLogin ? (
                  "Sign In"
                ) : (
                  "Create Account"
                )}
              </Button>

            </form>

            <div className="mt-6 text-center text-sm">
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="ml-1 text-primary font-semibold"
                disabled={isLoading}
              >
                {isLogin ? "Sign up" : "Sign in"}
              </button>
            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default Auth;
