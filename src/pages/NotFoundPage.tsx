import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  BriefcaseBusiness,
  Compass,
  Home,
  LayoutDashboard,
  LogIn,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { SkillBridgeLogo } from '../components/SkillBridgeLogo';

const QUICK_ROUTES = [
  { label: 'Academic Companion', to: '/companion', icon: BookOpen },
  { label: 'Skill Passport', to: '/passport', icon: ShieldCheck },
  { label: 'Career Guidance', to: '/career', icon: Compass },
  { label: 'Internships', to: '/internships', icon: BriefcaseBusiness },
  { label: 'Team Builder', to: '/teams', icon: Users },
];

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuth();

  const handleProtectedNav = (to: string, label: string) => {
    if (!user) {
      toast.info(`Please log in first to access ${label}.`);
      openAuthModal('login', true);
      return;
    }
    navigate(to);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0A0A0A] text-white flex flex-col justify-between">
      {/* Full-Bleed Artwork Layer */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="/images/mentoai-404.jpg"
          alt="Student explorer standing before a broken floating bridge with a glowing compass"
          className="h-full w-full object-cover object-[72%_center] opacity-95"
        />
        {/* Seamless dark fade so left-side typography stays razor sharp */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/60" />
      </div>

      {/* Header */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-6 py-6 sm:px-10 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="focus:outline-none"
          aria-label="MentoAI Home"
        >
          <SkillBridgeLogo compact={false} />
        </button>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-[#007BA7] hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Go Back
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-6 py-12 sm:px-10 flex-1 flex items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="max-w-xl space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF4D8D]/30 bg-[#FF4D8D]/10 px-3.5 py-1 text-xs font-semibold text-[#FF4D8D] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D8D]" />
            Error 404 · Broken Bridge
          </div>

          <div className="space-y-2">
            <p className="font-display text-7xl sm:text-8xl font-extrabold leading-none tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-200 to-[#00A8E8]">
              404
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Wrong turn. This path doesn&apos;t exist.
            </h1>
          </div>

          <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed max-w-md">
            Looks like the link is broken or the page was moved. Let&apos;s bridge you right back
            to your MentoAI workspace.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {!user ? (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login', true)}
                  className="btn-midnight-cerulean px-6 py-2.5 text-sm"
                >
                  <LogIn className="h-4 w-4 text-[#FF4D8D]" />
                  Log In to Continue
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-[#00A8E8] hover:bg-white/10"
                >
                  <Home className="h-4 w-4 text-[#00A8E8]" />
                  Back to Home
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="btn-midnight-cerulean px-6 py-2.5 text-sm"
                >
                  <Home className="h-4 w-4 text-[#FF4D8D]" />
                  Back to Home
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-[#00A8E8] hover:bg-white/10"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#00A8E8]" />
                  Open Dashboard
                </button>
              </>
            )}
          </div>

          {!user && (
            <p className="text-xs text-slate-400">
              New to MentoAI or signed out? Please{' '}
              <button
                type="button"
                onClick={() => openAuthModal('signup', true)}
                className="font-semibold text-[#00A8E8] hover:underline"
              >
                create an account
              </button>{' '}
              or log in before opening workspace pages.
            </p>
          )}

          {/* Quick Destinations */}
          <div className="pt-6 border-t border-white/10 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {user ? 'Jump directly to' : 'Workspace pages (login required)'}
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_ROUTES.map((route) => {
                const Icon = route.icon;
                return (
                  <button
                    key={route.to}
                    type="button"
                    onClick={() => handleProtectedNav(route.to, route.label)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#111111]/70 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-sm transition-colors hover:border-[#007BA7] hover:text-white"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#00A8E8]" />
                    {route.label}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl w-full mx-auto px-6 py-6 sm:px-10 text-xs text-slate-500">
        © {new Date().getFullYear()} MentoAI · Learn. Prove. Connect.
      </footer>
    </div>
  );
};
