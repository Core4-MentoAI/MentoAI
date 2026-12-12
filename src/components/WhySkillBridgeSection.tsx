import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

const BENEFITS = [
  'One platform instead of multiple disconnected tools.',
  'Personalized learning and career guidance.',
  'Evidence-backed skill representation.',
  'Transparent internship recommendations.',
  'Intelligent team collaboration.',
  'A connected academic and professional growth journey.',
];

export const WhySkillBridgeSection: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="why-skillbridge"
      className="py-20 sm:py-24 border-t border-[#E2E8F0] dark:border-white/10 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Benefits */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0A0A0A] dark:text-white sm:text-4xl">
              More Than an AI Tool. Your Complete Student Growth Partner.
            </h2>

            <ul className="space-y-3.5 pt-2">
              {BENEFITS.map((benefit, idx) => (
                <motion.li
                  key={benefit}
                  initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="flex items-start gap-3"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#007BA7]" />
                  <span className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {benefit}
                  </span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Right: Dashboard-style Connected Growth Illustration */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] dark:border-[#007BA7]/20 dark:bg-[#111111] p-6 sm:p-8 shadow-xl dark:shadow-[0_0_50px_-15px_rgba(14,165,233,0.25)] space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-600 dark:text-[#00A8E8]">
                  <Layers className="h-4 w-4" />
                  <span>Student Growth Intelligence</span>
                </div>
                <span className="rounded-full bg-[#FF4D8D]/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-300 ring-1 ring-[#FF4D8D]/25">
                  One Ecosystem
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-xl border border-[#E2E8F0]/80 bg-[#F8FAFC]/80 dark:border-white/10 dark:bg-[#FFFFFF]/[0.03] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0A0A0A] dark:text-white">
                    <Sparkles className="h-4 w-4 text-[#007BA7]" />
                    Academic Mastery
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Notes &amp; quizzes directly update your Skill Passport.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2E8F0]/80 bg-[#F8FAFC]/80 dark:border-white/10 dark:bg-[#FFFFFF]/[0.03] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0A0A0A] dark:text-white">
                    <ShieldCheck className="h-4 w-4 text-[#FF4D8D]" />
                    Verified Proof
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Clear evidence tiers separate claims from verified work.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2E8F0]/80 bg-[#F8FAFC]/80 dark:border-white/10 dark:bg-[#FFFFFF]/[0.03] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0A0A0A] dark:text-white">
                    <Compass className="h-4 w-4 text-[#007BA7]" />
                    Career Roadmap
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Pinpoints missing skills for your target engineering role.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2E8F0]/80 bg-[#F8FAFC]/80 dark:border-white/10 dark:bg-[#FFFFFF]/[0.03] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0A0A0A] dark:text-white">
                    <Users className="h-4 w-4 text-[#FF4D8D]" />
                    Balanced Teams
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Matches peers with complementary hackathon skills.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0]/80 bg-[#F8FAFC] dark:border-white/10 dark:bg-[#FFFFFF]/[0.02] px-4 py-3 text-center text-xs font-medium text-slate-700 dark:text-slate-300">
                &ldquo;One platform. Every step of your student journey.&rdquo;
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
