import React, { useEffect } from 'react';
import { Loader2, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading, openAuthModal } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      openAuthModal('login', false);
    }
  }, [loading, user, openAuthModal]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0A0A0A] text-slate-700 dark:text-slate-200 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#007BA7]" />
        <p className="text-sm font-medium">Checking your MentoAI session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0A0A0A] px-4 text-center">
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 shadow-lg dark:border-white/10 dark:bg-[#111111] max-w-sm space-y-3">
          <Lock className="mx-auto h-8 w-8 text-[#FF4D8D]" />
          <h2 className="font-display text-lg font-bold text-[#0A0A0A] dark:text-white">
            Authentication Required
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Please sign in or create an account to access your MentoAI student workspace.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
