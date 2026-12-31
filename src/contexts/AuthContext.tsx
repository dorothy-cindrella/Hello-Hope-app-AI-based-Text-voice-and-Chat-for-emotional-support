
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { API_BASE } from "@/config";

const DEMO_MODE = true;

/* ================= TYPES ================= */
export interface User {
  id: number;
  name: string;
  email: string;
  profile_completed: boolean;
}

export interface UserProfile {
  nickname: string;
  ageRange: string;
  gender: string;
  yearOfStudy: string;
  concerns: string[];
  goals: string[];
}

export interface AssessmentPayload {
  totalScore: number;
  severity: string;
  primaryConcern: string | null;
  stressScore: number;
  anxietyScore: number;
  depressionScore: number;
  mindfulnessScore: number;
}

interface AuthResult {
  user?: User;
  error?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  hasCompletedProfile: boolean;
  hasCompletedAssessment: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (name: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => void;
  saveProfile: (profile: UserProfile) => Promise<void>;
  completeAssessment: (data: AssessmentPayload) => Promise<void>;
}

/* ================= CONTEXT ================= */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return ctx;
};

/* ================= PROVIDER ================= */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [hasCompletedAssessment, setHasCompletedAssessment] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const hasCompletedProfile = !!user?.profile_completed;

  /* ---------- RESTORE SESSION ---------- */
  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("user");
      }
    }

    if (DEMO_MODE) {
      setHasCompletedAssessment(
        localStorage.getItem("adss_completed") === "true"
      );
    }

    setIsLoading(false);
  }, []);

  /* ---------- LOGIN ---------- */
  const login = async (
    email: string,
    password: string
  ): Promise<AuthResult> => {
    if (DEMO_MODE) {
      const demoUser: User = {
        id: 999999,
        name: "HelloHope Demo User",
        email: email || "demo@hellohope.app",
        profile_completed: true,
      };

      setUser(demoUser);
      setHasCompletedAssessment(true);

      localStorage.setItem("user", JSON.stringify(demoUser));
      localStorage.setItem("profile_completed", "true");
      localStorage.setItem("adss_completed", "true");

      return { user: demoUser };
    }

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) return { error: data.error };

      const loggedInUser: User = {
        id: data.user_id,
        name: data.name,
        email: data.email,
        profile_completed: data.profile_completed,
      };

      setUser(loggedInUser);
      localStorage.setItem("user", JSON.stringify(loggedInUser));

      const statusRes = await fetch(
        `${API_BASE}/adss/status/${loggedInUser.id}`
      );

      const statusData = await statusRes.json();
      setHasCompletedAssessment(!!statusData.completed);

      return { user: loggedInUser };
    } catch {
      return { error: "Server error" };
    }
  };

  /* ---------- SIGNUP ---------- */
  const signup = async (
    name: string,
    email: string,
    password: string
  ): Promise<AuthResult> => {
    if (DEMO_MODE) {
      const demoUser: User = {
        id: 999999,
        name: name || "HelloHope Demo User",
        email: email || "demo@hellohope.app",
        profile_completed: false,
      };

      setUser(demoUser);
      setHasCompletedAssessment(false);

      localStorage.setItem("user", JSON.stringify(demoUser));
      localStorage.setItem("profile_completed", "false");
      localStorage.setItem("adss_completed", "false");

      return { user: demoUser };
    }

    try {
      const res = await fetch(`${API_BASE}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return { error: data.error || "Signup failed" };
      }

      const newUser: User = {
        id: data.user_id,
        name: data.name,
        email: data.email,
        profile_completed: false,
      };

      setUser(newUser);
      setHasCompletedAssessment(false);
      localStorage.setItem("user", JSON.stringify(newUser));

      return { user: newUser };
    } catch {
      return { error: "Server error" };
    }
  };

  /* ---------- LOGOUT ---------- */
  const logout = () => {
    setUser(null);
    setHasCompletedAssessment(false);

    localStorage.removeItem("user");
    localStorage.removeItem("profile_completed");
    localStorage.removeItem("adss_completed");
  };

  /* ---------- PROFILE ---------- */
  const saveProfile = async (profile: UserProfile) => {
    if (!user) return;

    if (DEMO_MODE) {
      const updatedUser = {
        ...user,
        name: profile.nickname || user.name,
        profile_completed: true,
      };

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      localStorage.setItem("profile_completed", "true");
      return;
    }

    const res = await fetch(`${API_BASE}/profile/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.id,
        ...profile,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to save profile");
    }

    const updatedUser = { ...user, profile_completed: true };

    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  /* ---------- ASSESSMENT ---------- */
  const completeAssessment = async (data: AssessmentPayload) => {
    if (!user) return;

    if (DEMO_MODE) {
      setHasCompletedAssessment(true);
      localStorage.setItem("adss_completed", "true");
      return;
    }

    const res = await fetch(`${API_BASE}/adss/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id, ...data }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to submit assessment");
    }

    setHasCompletedAssessment(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        hasCompletedProfile,
        hasCompletedAssessment,
        login,
        signup,
        logout,
        saveProfile,
        completeAssessment,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
