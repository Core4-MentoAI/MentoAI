import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SkillBridgeLogo } from './SkillBridgeLogo';

export const Footer: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleSectionScroll = (id: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
        else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#E2E8F0] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#0A0A0A] py-12 text-slate-600 dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Left */}
          <div className="md:col-span-5 space-y-3">
            <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <SkillBridgeLogo compact={false} />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed">
              Your intelligent AI-powered companion for academics, verified skills, career
              roadmaps, internships, and team building.
            </p>
            <p className="text-xs font-semibold tracking-wide text-sky-600 dark:text-[#00A8E8]">
              Learn. Prove. Connect.
            </p>
          </div>

          {/* Middle */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display text-sm font-semibold text-[#0A0A0A] dark:text-white">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Home', id: 'top' },
                { label: 'Features', id: 'features' },
                { label: 'How It Works', id: 'how-it-works' },
                { label: 'Why MentoAi', id: 'why-skillbridge' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSectionScroll(item.id)}
                    className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Right */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display text-sm font-semibold text-[#0A0A0A] dark:text-white">
              Account &amp; Support
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/login" className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
                  Sign Up
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
                  Contact / Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#E2E8F0] dark:border-white/10 pt-6 text-xs sm:flex-row">
          <p>Copyright © 2026 MentoAi.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#0A0A0A] dark:hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
