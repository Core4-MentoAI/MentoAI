import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export const FinalCtaSection: React.FC = () => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-20 sm:py-24 border-t border-[#E2E8F0] dark:border-white/10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="relative overflow-hidden rounded-3xl border border-[#007BA7]/25 bg-gradient-to-br from-slate-900 via-[#111111] to-slate-950 px-6 py-14 sm:px-12 sm:py-16 text-center shadow-[0_0_80px_-20px_rgba(14,165,233,0.35)]"
        >
          <motion.div
            animate={shouldReduceMotion ? undefined : { scale: [1, 1.08, 1], opacity: [0.35, 0.5, 0.35] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-[#007BA7]/20 blur-3xl"
            aria-hidden="true"
          />
          <motion.div
            animate={shouldReduceMotion ? undefined : { scale: [1, 1.1, 1], opacity: [0.25, 0.4, 0.25] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-[#FF4D8D]/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-2xl space-y-5">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Your Future Doesn&apos;t Build Itself. Start Building It Today.
            </h2>
            <p className="text-base text-slate-300">
              Learn new skills, prove what you can do, and discover opportunities waiting for you.
            </p>
            <div className="pt-2">
              <motion.button
                whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                type="button"
                onClick={() => navigate('/signup')}
                className="btn-midnight-cerulean px-8 py-3.5 text-sm"
              >
                <span>Get Started with MentoAi</span>
                <ArrowRight className="h-4 w-4 text-[#FF4D8D]" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
