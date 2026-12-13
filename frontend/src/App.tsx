import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthModal } from './components/auth/AuthModal';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { ContactSupportPage } from './pages/ContactSupportPage';
import { LegalPage } from './pages/LegalPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardShellPage } from './pages/DashboardShellPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AppErrorBoundary } from './components/AppErrorBoundary';

const AuthRouteRedirect: React.FC<{ mode: 'login' | 'signup' }> = ({ mode }) => {
  const { user, loading, openAuthModal } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      openAuthModal(mode, true);
    }
  }, [loading, user, mode, openAuthModal]);

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }
  return <LandingPage />;
};

export function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" richColors closeButton />
          <AuthModal />
          <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthRouteRedirect mode="login" />} />
          <Route path="/signup" element={<AuthRouteRedirect mode="signup" />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/contact" element={<ContactSupportPage />} />
          <Route path="/privacy" element={<LegalPage mode="privacy" />} />
          <Route path="/terms" element={<LegalPage mode="terms" />} />

          {/* Keep the human-readable Team Builder URL compatible with the API-backed route. */}
          <Route path="/team-builder" element={<Navigate to="/teams" replace />} />

          {/* Protected Student Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardShellPage sectionTitle="Dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/companion"
            element={
              <ProtectedRoute>
                <DashboardShellPage sectionTitle="AI Academic Companion" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/passport"
            element={
              <ProtectedRoute>
                <DashboardShellPage sectionTitle="Verifiable Skill Passport" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/career"
            element={
              <ProtectedRoute>
                <DashboardShellPage sectionTitle="Career Guidance" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/internships"
            element={
              <ProtectedRoute>
                <DashboardShellPage sectionTitle="Internship Matching" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams"
            element={
              <ProtectedRoute>
                <DashboardShellPage sectionTitle="Smart Team Builder" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <DashboardShellPage sectionTitle="Settings" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <DashboardShellPage sectionTitle="Notifications" />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AppErrorBoundary>
  );
}

export default App;
