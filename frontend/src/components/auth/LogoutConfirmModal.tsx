import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Loader2, LogOut, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface LogoutConfirmModalProps {
  open: boolean;
  onClose: () => void;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({ open, onClose }) => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleConfirm = async () => {
    setLoading(true);
    const res = await signOut();
    setLoading(false);
    onClose();
    if (res.ok) {
      toast.success(res.message);
      navigate('/', { replace: true });
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm Logout"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF4D8D]/15 text-[#FF4D8D]">
              <LogOut className="h-4 w-4" />
            </div>
            <h3 className="font-display text-base font-bold text-[#0A0A0A] dark:text-white">
              Log Out of MentoAI?
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-[#F1F5F9] dark:hover:bg-[#FFFFFF]/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          You will be signed out of your current session and returned to the MentoAI landing page.
        </p>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F8FAFC] dark:border-white/15 dark:text-slate-300 dark:hover:bg-[#FFFFFF]/10"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF4D8D] px-4 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Confirm Logout
          </button>
        </div>
      </div>
    </div>
  );
};
