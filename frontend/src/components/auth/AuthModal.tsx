import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AUTH_MESSAGES, isStrongPassword, isValidEmail } from '../../utils/authErrors';
import { SkillBridgeLogo } from '../SkillBridgeLogo';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authModalTab,
    authModalDismissible,
    closeAuthModal,
    setAuthModalTab,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordReset,
  } = useAuth();

  const navigate = useNavigate();

  // Shared UI state
  const [submitting, setSubmitting] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Signup state
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPwd, setShowSignupPwd] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');

  const switchTab = (tab: 'login' | 'signup' | 'forgot') => {
    setInlineError(null);
    setVerificationEmailSent(false);
    setAuthModalTab(tab);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError(null);

    if (!isValidEmail(loginEmail)) {
      setInlineError(AUTH_MESSAGES.INVALID_EMAIL);
      toast.error(AUTH_MESSAGES.INVALID_EMAIL);
      return;
    }
    if (!loginPassword) {
      setInlineError('Please enter your password.');
      toast.error('Please enter your password.');
      return;
    }

    setSubmitting(true);
    const res = await signInWithEmail(loginEmail, loginPassword, rememberMe);
    setSubmitting(false);

    if (!res.ok) {
      setInlineError(res.message);
      toast.error(res.message);
      return;
    }

    toast.success(res.message);
    navigate('/dashboard');
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError(null);

    if (!fullName.trim() || !college.trim()) {
      const msg = 'Please enter your full name and college/university.';
      setInlineError(msg);
      toast.error(msg);
      return;
    }
    if (!isValidEmail(signupEmail)) {
      setInlineError(AUTH_MESSAGES.INVALID_EMAIL);
      toast.error(AUTH_MESSAGES.INVALID_EMAIL);
      return;
    }
    if (!isStrongPassword(signupPassword)) {
      setInlineError(AUTH_MESSAGES.WEAK_PASSWORD);
      toast.error(AUTH_MESSAGES.WEAK_PASSWORD);
      return;
    }
    if (signupPassword !== confirmPassword) {
      setInlineError(AUTH_MESSAGES.PASSWORD_MISMATCH);
      toast.error(AUTH_MESSAGES.PASSWORD_MISMATCH);
      return;
    }
    if (!agreedTerms) {
      const msg = 'Please agree to the Terms and Conditions to continue.';
      setInlineError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    const res = await signUpWithEmail({
      fullName,
      college,
      email: signupEmail,
      password: signupPassword,
    });
    setSubmitting(false);

    if (!res.ok) {
      setInlineError(res.message);
      toast.error(res.message);
      return;
    }

    toast.success(res.message);
    if (res.needsEmailVerification) {
      setVerificationEmailSent(true);
    } else {
      navigate('/dashboard');
    }
  };

  const handleGoogleAuth = async () => {
    setInlineError(null);
    setSubmitting(true);
    const res = await signInWithGoogle();
    setSubmitting(false);
    if (!res.ok) {
      setInlineError(res.message);
      toast.error(res.message);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError(null);
    if (!isValidEmail(resetEmail)) {
      setInlineError(AUTH_MESSAGES.INVALID_EMAIL);
      toast.error(AUTH_MESSAGES.INVALID_EMAIL);
      return;
    }

    setSubmitting(true);
    const res = await sendPasswordReset(resetEmail);
    setSubmitting(false);

    if (!res.ok) {
      setInlineError(res.message);
      toast.error(res.message);
      return;
    }

    toast.success(res.message);
    switchTab('login');
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="MentoAI Authentication"
        >
          {/* Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={authModalDismissible ? closeAuthModal : undefined}
            className="fixed inset-0 bg-black/65 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-7 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A]"
          >
            {/* Close Button — closes modal, and returns home if on a protected route */}
            <button
              type="button"
              onClick={() => {
                closeAuthModal();
                if (!authModalDismissible) {
                  navigate('/');
                }
              }}
              aria-label={authModalDismissible ? 'Close authentication popup' : 'Back to home page'}
              title={authModalDismissible ? 'Close' : 'Back to Home'}
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-[#F1F5F9] hover:text-slate-700 dark:hover:bg-[#FFFFFF]/10 dark:hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div className="flex flex-col items-center text-center space-y-2 mb-5">
              <SkillBridgeLogo compact={false} />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {authModalTab === 'login' && 'Sign in to access your Student Growth Dashboard'}
                {authModalTab === 'signup' && 'Create your free student account'}
                {authModalTab === 'forgot' && 'Reset your MentoAI account password'}
              </p>
            </div>

            {/* Tab Switcher */}
            {authModalTab !== 'forgot' && (
              <div className="grid grid-cols-2 rounded-xl bg-[#F1F5F9] p-1 mb-5 dark:bg-[#FFFFFF]/5">
                <button
                  type="button"
                  onClick={() => switchTab('login')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    authModalTab === 'login'
                      ? 'bg-[#FFFFFF] text-[#0A0A0A] shadow-sm dark:bg-[#007BA7] dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('signup')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    authModalTab === 'signup'
                      ? 'bg-[#FFFFFF] text-[#0A0A0A] shadow-sm dark:bg-[#007BA7] dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            {/* Inline Error Banner */}
            {inlineError && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#FF4D8D]/30 bg-[#FF4D8D]/10 p-3 text-xs text-rose-600 dark:text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{inlineError}</span>
              </div>
            )}

            {/* Email Verification Notice */}
            {verificationEmailSent ? (
              <div className="rounded-2xl border border-[#007BA7]/30 bg-[#007BA7]/10 p-5 text-center space-y-3">
                <MailCheck className="mx-auto h-9 w-9 text-[#007BA7] dark:text-[#00A8E8]" />
                <h3 className="font-display text-base font-bold text-[#0A0A0A] dark:text-white">
                  Verify Your Email
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  We sent a verification link to <strong>{signupEmail}</strong>. Please verify your
                  email before accessing protected dashboard features.
                </p>
                <button
                  type="button"
                  onClick={() => switchTab('login')}
                  className="w-full rounded-full bg-[#007BA7] py-2.5 text-xs font-semibold text-white hover:brightness-110"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <>
                {/* LOGIN FORM */}
                {authModalTab === 'login' && (
                  <div className="space-y-4">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleGoogleAuth}
                      className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] py-2.5 text-sm font-medium text-slate-800 hover:bg-[#F8FAFC] disabled:opacity-60 dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white dark:hover:bg-[#FFFFFF]/10 transition-colors"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                        />
                      </svg>
                      <span>Google sign-in unavailable</span>
                    </button>

                    <p className="-mt-2 text-center text-[11px] text-slate-500 dark:text-slate-400">Google sign-in is not available with the current backend.</p>

                    <div className="relative flex items-center">
                      <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10" />
                      <span className="mx-3 text-[11px] uppercase tracking-wider text-slate-400">
                        or
                      </span>
                      <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10" />
                    </div>

                    <form onSubmit={handleLogin} className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="you@university.edu"
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0A0A0A] focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Password
                        </label>
                        <div className="relative">
                          <input
                            type={showLoginPwd ? 'text' : 'password'}
                            required
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 pr-10 text-sm text-[#0A0A0A] focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPwd((s) => !s)}
                            aria-label={showLoginPwd ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            {showLoginPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <label className="inline-flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="rounded border-slate-300 text-[#007BA7] focus:ring-[#007BA7]"
                          />
                          Remember me
                        </label>
                        <button
                          type="button"
                          onClick={() => switchTab('forgot')}
                          className="font-medium text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                        >
                          Forgot Password?
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full btn-midnight-cerulean py-3 text-sm"
                      >
                        {submitting && <Loader2 className="h-4 w-4 animate-spin text-[#FF4D8D]" />}
                        <span>{submitting ? 'Signing in...' : 'Login'}</span>
                      </button>
                    </form>

                    <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                      New to MentoAI?{' '}
                      <button
                        type="button"
                        onClick={() => switchTab('signup')}
                        className="font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                      >
                        Create a New Account
                      </button>
                    </p>
                  </div>
                )}

                {/* SIGNUP FORM */}
                {authModalTab === 'signup' && (
                  <form onSubmit={handleSignup} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Aarav Sharma"
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A0A0A] focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          College / University *
                        </label>
                        <input
                          type="text"
                          required
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          placeholder="NIT / IIT / University"
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A0A0A] focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="you@university.edu"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0A0A0A] focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Password * <span className="text-[10px] text-slate-400">(8+ chars, letter &amp; number)</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showSignupPwd ? 'text' : 'password'}
                          required
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 pr-10 text-sm text-[#0A0A0A] focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignupPwd((s) => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        >
                          {showSignupPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Confirm Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#0A0A0A] focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
                      />
                    </div>

                    <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedTerms}
                        onChange={(e) => setAgreedTerms(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-[#007BA7] focus:ring-[#007BA7]"
                      />
                      <span>I agree to the MentoAI Terms of Service and Privacy Policy.</span>
                    </label>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full btn-midnight-cerulean py-3 text-sm"
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin text-[#FF4D8D]" />}
                      <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                    </button>

                    <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchTab('login')}
                        className="font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                      >
                        Login
                      </button>
                    </p>
                  </form>
                )}

                {/* FORGOT PASSWORD FORM */}
                {authModalTab === 'forgot' && (
                  <form onSubmit={handleForgotSubmit} className="space-y-4">
                    <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">Password reset is currently unavailable because the backend has no reset endpoint.</p>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Registered Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="you@university.edu"
                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0A0A0A] focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full btn-midnight-cerulean py-3 text-sm"
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin text-[#FF4D8D]" />}
                      <span>Password reset unavailable</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => switchTab('login')}
                      className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                    >
                      Back to Login
                    </button>
                  </form>
                )}
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

