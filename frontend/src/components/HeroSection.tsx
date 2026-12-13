import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : 40]);

  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden hero-glow-light dark:hero-glow-dark pt-28 pb-20 sm:pt-36 sm:pb-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: Copy & CTAs */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-6 space-y-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#007BA7]/30 bg-[#007BA7]/10 px-3.5 py-1.5 text-xs font-medium text-sky-700 dark:text-[#38BDF8]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF4D8D]" />
              <span>Your Complete AI-Powered Student Companion</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Learn Better.{' '}
              <span className="bg-gradient-to-r from-[#007BA7] via-[#00A8E8] to-[#FF4D8D] bg-clip-text text-transparent">
                Prove Your Skills.
              </span>{' '}
              Build Your Future.
            </h1>

            <p className="mx-auto lg:mx-0 max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Master your academics, prove your skills, and unlock internships &amp; hackathon teams
              — all in one intelligent student platform.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <motion.button
                whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                type="button"
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto btn-midnight-cerulean px-7 py-3.5 text-sm group"
              >
                <span>Get Started for Free</span>
                <ArrowRight className="h-4 w-4 text-[#FF4D8D] group-hover:text-white transition-colors" />
              </motion.button>

              <motion.button
                whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                type="button"
                onClick={scrollToFeatures}
                className="w-full sm:w-auto btn-secondary-clean px-6 py-3.5 text-sm"
              >
                Explore Features
              </motion.button>
            </div>
          </motion.div>

          {/* Right: Sleek Cerulean + Neon Rose + Jet Black Student Growth Hub */}
          <motion.div
            style={{ y: visualY }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: 'easeOut' }}
            className="lg:col-span-6 relative"
          >
            <div
              className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#007BA7]/20 via-[#00A8E8]/10 to-[#FF4D8D]/20 blur-2xl"
              aria-hidden="true"
            />

            <div className="relative rounded-3xl border border-[#E2E8F0]/90 bg-[#FFFFFF]/90 dark:border-white/10 dark:bg-[#111111]/95 p-6 shadow-2xl backdrop-blur-xl space-y-5">
              {/* Top Radial Readiness + Live Summary */}
              <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-[#E2E8F0]/80 bg-[#F8FAFC]/80 dark:border-white/10 dark:bg-[#FFFFFF]/[0.03] p-5">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                  <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-slate-200 dark:text-white/10"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke="url(#heroRingGrad)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray="264"
                      strokeDashoffset="48"
                      fill="none"
                    />
                    <defs>
                      <linearGradient id="heroRingGrad" x1="0" y1="0" x2="100" y2="100">
                        <stop offset="0%" stopColor="#007BA7" />
                        <stop offset="100%" stopColor="#FF4D8D" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute text-center">
                    <span className="font-display text-xl font-extrabold text-[#0A0A0A] dark:text-white">
                      82%
                    </span>
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-sky-600 dark:text-[#00A8E8]">
                      Ready
                    </p>
                  </div>
                </div>

                <div className="text-center sm:text-left space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF4D8D]/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-[#00A8E8]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D8D] animate-pulse" />
                    Student Growth Engine
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0A0A0A] dark:text-white">
                    Full Stack Developer Track
                  </h3>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Illustrative preview · sample values</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Sample skill and opportunity counts · not a real student record
                  </p>
                </div>
              </div>

              {/* 3 Connected Pillar Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-[#E2E8F0]/80 bg-[#FFFFFF] dark:border-white/10 dark:bg-[#FFFFFF]/[0.03] p-3.5 space-y-1.5">
                  <BookOpenCheck className="h-4 w-4 text-[#007BA7]" />
                  <p className="text-xs font-bold text-[#0A0A0A] dark:text-white">Learn</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    AI Notes &amp; Quizzes
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0]/80 bg-[#FFFFFF] dark:border-white/10 dark:bg-[#FFFFFF]/[0.03] p-3.5 space-y-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#FF4D8D]" />
                  <p className="text-xs font-bold text-[#0A0A0A] dark:text-white">Prove</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Verified Passport
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0]/80 bg-[#FFFFFF] dark:border-white/10 dark:bg-[#FFFFFF]/[0.03] p-3.5 space-y-1.5">
                  <Users className="h-4 w-4 text-[#00A8E8]" />
                  <p className="text-xs font-bold text-[#0A0A0A] dark:text-white">Connect</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Internships &amp; Teams
                  </p>
                </div>
              </div>

              {/* Bottom Opportunity Strip */}
              <div className="flex items-center justify-between rounded-2xl border border-[#007BA7]/20 bg-gradient-to-r from-[#007BA7]/10 to-[#FF4D8D]/10 px-4 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BriefcaseBusiness className="h-4 w-4 shrink-0 text-[#007BA7]" />
                  <span className="truncate text-xs font-semibold text-[#0A0A0A] dark:text-white">
                    Explainable Internship Compatibility
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-[#FF4D8D] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Sample fit
                </span>
              </div>
            </div>

            {/* Floating Verification Pill */}
            <motion.div
              animate={shouldReduceMotion ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 -left-4 rounded-2xl border border-[#007BA7]/30 bg-[#FFFFFF]/95 dark:bg-[#111111]/95 px-4 py-2.5 shadow-xl backdrop-blur-md"
            >
              <CheckCircle2 className="h-4 w-4 text-[#007BA7] shrink-0" />
              <div className="text-left">
                <p className="text-[11px] font-bold text-[#0A0A0A] dark:text-white">
                  Skill Passport Verified
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Example skills · not independently verified
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
