
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Chat from "./pages/Chat";
import Mood from "./pages/Mood";
import Relax from "./pages/Relax";
import Appointments from "./pages/Appointments";
import Assessment from "./pages/Assessment";
import Auth from "./pages/Auth";
import ProfileSetup from "./pages/ProfileSetup";
import NotFound from "./pages/NotFound";
import CalmFocusGame from "./pages/CalmFocusGame";

/* ADMIN IMPORTS */
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

const queryClient = new QueryClient();

/* SMART ROOT REDIRECT */
const RootRedirect = () => {
  const { user, hasCompletedProfile, hasCompletedAssessment } = useAuth();

  if (!user) return <Navigate to="/auth" replace />;
  if (!hasCompletedProfile) return <Navigate to="/profile-setup" replace />;
  if (!hasCompletedAssessment) return <Navigate to="/assessment" replace />;

  return <Navigate to="/home" replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />

        {/* GitHub Pages repository base path */}
        <BrowserRouter basename="/Hello-Hope-app-AI-based-Text-voice-and-Chat-for-emotional-support">
          <Routes>

            {/* ADMIN ROUTES */}
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />

            {/* ROOT ROUTE */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="/auth" element={<Auth />} />

            <Route
              path="/profile-setup"
              element={
                <ProtectedRoute requireProfile={false} requireAssessment={false}>
                  <ProfileSetup />
                </ProtectedRoute>
              }
            />

            <Route
              path="/assessment"
              element={
                <ProtectedRoute requireAssessment={false}>
                  <Assessment />
                </ProtectedRoute>
              }
            />

            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <Index />
                </ProtectedRoute>
              }
            />

            <Route
              path="/chat"
              element={
                <ProtectedRoute>
                  <Chat />
                </ProtectedRoute>
              }
            />

            <Route
              path="/mood"
              element={
                <ProtectedRoute>
                  <Mood />
                </ProtectedRoute>
              }
            />

            <Route
              path="/relax"
              element={
                <ProtectedRoute>
                  <Relax />
                </ProtectedRoute>
              }
            />

            <Route
              path="/appointments"
              element={
                <ProtectedRoute>
                  <Appointments />
                </ProtectedRoute>
              }
            />

            <Route
              path="/calm-focus"
              element={
                <ProtectedRoute>
                  <CalmFocusGame />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />

          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
