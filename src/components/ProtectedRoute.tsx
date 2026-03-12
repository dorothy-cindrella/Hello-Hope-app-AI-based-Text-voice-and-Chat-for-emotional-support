import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
  children: JSX.Element;
  requireProfile?: boolean;
  requireAssessment?: boolean;
}

export const ProtectedRoute = ({
  children,
  requireProfile = true,
  requireAssessment = true,
}: Props) => {
  const {
    user,
    isLoading,
    hasCompletedProfile,
    hasCompletedAssessment,
  } = useAuth();

  const location = useLocation();

  // ⏳ wait until session restored
  if (isLoading) return null;

  // ❌ not logged in
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // ✅ read latest values from localStorage (IMPORTANT FIX)
  const profileCompleted =
    hasCompletedProfile ||
    localStorage.getItem("profile_completed") === "true";

  const assessmentCompleted =
    hasCompletedAssessment ||
    localStorage.getItem("adss_completed") === "true";

  // ❌ profile required but not completed
  if (requireProfile && !profileCompleted) {
    if (location.pathname !== "/profile-setup") {
      return <Navigate to="/profile-setup" replace />;
    }
  }

  // ❌ assessment required but not completed
  if (requireAssessment && !assessmentCompleted) {
    if (location.pathname !== "/assessment") {
      return <Navigate to="/assessment" replace />;
    }
  }

  return children;
};