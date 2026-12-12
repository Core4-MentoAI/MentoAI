import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, UserPlus } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

interface AuthPlaceholderPageProps {
  mode: 'login' | 'signup';
}

export const AuthPlaceholderPage: React.FC<AuthPlaceholderPageProps> = ({ mode }) => {
  const isLogin = mode === 'login';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-slate-100 transition-colors duration-200">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 pt-24 pb-16 hero-glow-light dark:hero-glow-dark">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF]/95 dark:border-white/10 dark:bg-[#111111]/95 p-7 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#007BA7]/30 bg-[#007BA7]/15 text-sky-600 dark:text-[#00A8E8]">
              {isLogin ? <Lock className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0A0A0A] dark:text-white">
              {isLogin ? 'Welcome Back to MentoAi' : 'Create Your MentoAi Account'}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isLogin
                ? 'Log in to access your Skill Passport, AI Companion, and matches.'
                : 'Start learning, proving your skills, and finding opportunities for free.'}
            </p>
          </div>

            <button
              type="button"
              className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] py-2.5 text-sm font-medium text-slate-800 hover:bg-[#F8FAFC] dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white dark:hover:bg-[#FFFFFF]/10 transition-colors"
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
              <span>Continue with Google</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10" />
              <span className="mx-3 shrink-0 text-[11px] uppercase tracking-wider text-slate-400">
                or
              </span>
              <div className="flex-grow border-t border-[#E2E8F0] dark:border-white/10" />
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-slate-400 focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                College Email
              </label>
              <input
                type="email"
                placeholder="you@university.edu"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-slate-400 focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-slate-400 focus:border-[#007BA7] focus:outline-none dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full btn-midnight-cerulean py-3 text-sm"
            >
              {isLogin ? 'Log In' : 'Create Free Account'}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-[#E2E8F0] dark:border-white/10">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-[#0A0A0A] dark:hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </Link>
            <Link
              to={isLogin ? '/signup' : '/login'}
              className="font-medium text-sky-600 hover:text-[#007BA7] dark:text-[#00A8E8]"
            >
              {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Log In'}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
