import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BookOpenCheck, Code2, ShieldCheck, Users } from 'lucide-react';

const STEPS = [
  {
    step: 'Step 1',
    title: 'Learn',
    description:
      'Use the AI Academic Companion to understand concepts, practice, and improve your knowledge.',
    icon: BookOpenCheck,
    tone: 'cerulean' as const,
  },
  {
    step: 'Step 2',
    title: 'Build',
    description:
      'Complete projects, assessments, and learning activities to develop practical skills.',
    icon: Code2,
    tone: 'rose' as const,
  },
  {
    step: 'Step 3',
    title: 'Prove',
    description:
      'Add certificates, projects, and assessment results to your Skill Passport as supporting evidence.',
    icon: ShieldCheck,
    tone: 'cerulean' as const,
  },
  {
    step: 'Step 4',
    title: 'Connect',
    description:
      'Discover internships and connect with students who complement your skills for collaborative projects.',
    icon: Users,
    tone: 'rose' as const,
  },
];

export const HowItWorksSection: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="py-20 sm:py-24 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0A0A0A] scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#0A0A0A] dark:text-white sm:text-4xl">
            Your Journey from{' '}
            <span className="bg-gradient-to-r from-[#007BA7] via-[#00A8E8] to-[#FF4D8D] bg-clip-text text-transparent">
              Learning to Opportunities.
            </span>
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            MentoAi connects every step of your student journey.
          </p>
        </motion.div>

        <div className="relative mt-14">
          {/* Animated Desktop Horizontal Connector */}
          <motion.div
            initial={shouldReduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="hidden lg:block origin-left absolute top-7 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-[#007BA7] via-[#00A8E8] to-[#FF4D8D]"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-4 lg:gap-6">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              const isRose = item.tone === 'rose';

              return (
                <motion.div
                  key={item.title}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                  className="relative flex lg:flex-col items-start lg:items-center lg:text-center gap-4"
                >
                  {idx < STEPS.length - 1 && (
                    <div
                      className="lg:hidden absolute left-7 top-16 bottom-[-2rem] w-px bg-gradient-to-b from-[#007BA7] to-[#FF4D8D]"
                      aria-hidden="true"
                    />
                  )}

                  <div
                    className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border bg-white dark:bg-[#0A0A0A] ${
                      isRose
                        ? 'border-[#FF4D8D]/50 text-[#FF4D8D] shadow-[0_0_24px_-4px_rgba(255,77,141,0.55)]'
                        : 'border-[#007BA7]/50 text-[#007BA7] dark:text-[#00A8E8] shadow-[0_0_24px_-4px_rgba(0,168,232,0.55)]'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>

                  <div className="lg:mt-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                        isRose
                          ? 'bg-[#FF4D8D]/15 text-[#FF4D8D]'
                          : 'bg-[#007BA7]/15 text-[#007BA7] dark:text-[#00A8E8]'
                      }`}
                    >
                      {item.step}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-bold text-[#0A0A0A] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
