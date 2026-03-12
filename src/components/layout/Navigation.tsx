import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { 
  MessageCircle, 
  Heart, 
  Sparkles, 
  Calendar, 
  Home,
  ClipboardList,
  LogOut
} from "lucide-react";

const navItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/assessment", label: "Assess", icon: ClipboardList },
  { path: "/chat", label: "Chat", icon: MessageCircle },
  { path: "/mood", label: "Mood", icon: Heart },
  { path: "/relax", label: "Relax", icon: Sparkles },
  { path: "/appointments", label: "Book", icon: Calendar },
];

export function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 hidden md:block">
        <div className="mx-auto max-w-5xl px-6 py-4">
          <div className="flex items-center justify-between rounded-3xl bg-card/80 backdrop-blur-xl border border-border/50 px-6 py-3 shadow-card">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl gradient-hope flex items-center justify-center shadow-soft">
                <span className="text-xl">🌿</span>
              </div>
              <span className="font-quicksand font-bold text-xl text-foreground">
                Hello Hope
              </span>
            </Link>

            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "gap-2 rounded-xl transition-all",
                        isActive && "bg-primary/10 text-primary"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="gap-2 rounded-xl transition-all text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
        <div className="mx-4 mb-4">
          <div className="flex items-center justify-around rounded-3xl bg-card/90 backdrop-blur-xl border border-border/50 px-4 py-3 shadow-card">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "rounded-xl transition-all",
                      isActive && "bg-primary/10 text-primary shadow-soft"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Header */}
      <header className="fixed top-0 left-0 right-0 z-50 md:hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-background/80 backdrop-blur-xl border-b border-border/50">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl gradient-hope flex items-center justify-center shadow-soft">
              <span className="text-lg">🌿</span>
            </div>
            <span className="font-quicksand font-bold text-lg text-foreground">
              Hello Hope
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>
    </>
  );
}
