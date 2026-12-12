import React from 'react';
import { motion } from 'framer-motion';

interface SkillBridgeLogoProps {
  compact?: boolean;
  className?: string;
}

export const SkillBridgeLogo: React.FC<SkillBridgeLogoProps> = ({
  compact = false,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Brain + Open Book Emblem in Cerulean Blue, Jet Black & Neon Rose */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-8 h-8 sm:w-9 sm:h-9 shrink-0"
        aria-hidden="true"
      >
        {/* Left brain hemisphere */}
        <path
          d="M29 12C29 9.2 26.8 7 24 7C21.6 7 19.6 8.6 19 10.8C15.5 11.3 12.8 14.3 12.8 18C12.8 18.7 12.9 19.3 13.1 19.9C10.7 21.3 9 23.9 9 27C9 30.8 11.5 34 15 35C16.2 38 19.2 40 22.8 40H29V12Z"
          stroke="#0284C7"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right brain hemisphere */}
        <path
          d="M35 12C35 9.2 37.2 7 40 7C42.4 7 44.4 8.6 45 10.8C48.5 11.3 51.2 14.3 51.2 18C51.2 18.7 51.1 19.3 50.9 19.9C53.3 21.3 55 23.9 55 27C55 30.8 52.5 34 49 35C47.8 38 44.8 40 41.2 40H35V12Z"
          stroke="#0EA5E9"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Neural circuit paths + Neon Rose nodes */}
        <path d="M29 21H22L19 18" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="18" cy="17.5" r="2.4" fill="#F43F5E" />
        <path d="M29 30H21L17 33" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="16.5" cy="33.5" r="2.4" fill="#F43F5E" />

        <path d="M35 21H42L45 18" stroke="#0EA5E9" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="46" cy="17.5" r="2.4" fill="#F43F5E" />
        <path d="M35 30H43L47 33" stroke="#0EA5E9" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="47.5" cy="33.5" r="2.4" fill="#F43F5E" />

        {/* Open Book Base */}
        <path
          d="M10 47C17 47 26 49.5 32 54C38 49.5 47 47 54 47"
          stroke="#0284C7"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 41.5C20 42 26.5 44.2 32 48.5C37.5 44.2 44 42 50 41.5"
          stroke="#0EA5E9"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Full Wordmark + Tagline when at top; hides smoothly on scroll */}
      {!compact && (
        <motion.div
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -6 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col leading-none"
        >
          <div className="flex items-center gap-1.5">
            <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-slate-950 dark:text-white">
              Mento
            </span>
            <span className="inline-flex items-center justify-center rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-bold text-white ring-2 ring-rose-500">
              AI
            </span>
          </div>
          <span className="hidden sm:block mt-0.5 text-[8.5px] font-semibold tracking-[0.18em] text-slate-500 dark:text-slate-400">
            LEARN. PROVE. CONNECT.
          </span>
        </motion.div>
      )}
    </div>
  );
};
