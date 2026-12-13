import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { KeyRound, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AUTH_MESSAGES, isStrongPassword } from '../utils/authErrors';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const ResetPasswordPage: React.FC = () => {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStrongPassword(password)) {
      toast.error(AUTH_MESSAGES.WEAK_PASSWORD);
      return;
    }
    if (password !== confirm) {
      toast.error(AUTH_MESSAGES.PASSWORD_MISMATCH);
      return;
    }
    setLoading(true);
    const res = await updatePassword(password);
    setLoading(false);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-slate-100">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 pt-24 pb-16">
        <div className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 shadow-xl dark:border-white/10 dark:bg-[#111111] space-y-5">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#007BA7]/15 text-[#007BA7]">
              <KeyRound className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold">Set a New Password</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose a strong password (8+ characters, including a letter and a number).
            </p>
          </div>

          <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">Password changes are unavailable because the backend does not provide a password-reset endpoint.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">New Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm dark:border-white/15 dark:bg-[#FFFFFF]/5"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm dark:border-white/15 dark:bg-[#FFFFFF]/5"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-midnight-cerulean py-3 text-sm"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin text-[#FF4D8D]" />}
              <span>Password change unavailable</span>
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

