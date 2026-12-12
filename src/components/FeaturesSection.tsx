import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Compass,
  ShieldCheck,
  Users,
} from 'lucide-react';

const FEATURES = [
  {
    title: 'AI Academic Companion',
    description:
      'Upload your notes and PDFs, ask questions, generate summaries and quizzes, and get personalized academic assistance.',
    icon: BookOpen,
    accent: 'from-[#007BA7]/25 to-[#00A8E8]/10 text-[#007BA7] dark:text-[#00A8E8] border-[#007BA7]/40',
  },
  {
    title: 'Verifiable Skill Passport',
    description:
      'Showcase your skills with certificates, projects, GitHub repositories, and assessments. Build a credible profile backed by evidence.',
    icon: ShieldCheck,
    accent: 'from-[#FF4D8D]/25 to-[#FF4D8D]/10 text-[#FF4D8D] dark:text-[#FF4D8D] border-[#FF4D8D]/45',
  },
  {
    title: 'AI Career Guidance',
    description:
      'Discover the skills required for your dream career, identify your skill gaps, and follow a personalized learning roadmap.',
    icon: Compass,
    accent: 'from-[#007BA7]/25 to-[#00A8E8]/10 text-[#007BA7] dark:text-[#38BDF8] border-[#007BA7]/40',
  },
  {
    title: 'Smart Internship Matching',
    description:
      'Explore relevant internship opportunities based on your skills and eligibility. Understand why each opportunity matches your profile.',
    icon: BriefcaseBusiness,
    accent: 'from-[#FF4D8D]/25 to-[#007BA7]/15 text-[#FF4D8D] dark:text-[#FF4D8D] border-[#FF4D8D]/45',
  },
  {
    title: 'Smart Team Builder',
    description:
      'Find teammates with complementary skills and build balanced teams for hackathons, projects, and competitions.',
    icon: Users,
    accent: 'from-[#007BA7]/25 to-[#FF4D8D]/15 text-[#007BA7] dark:text-[#00A8E8] border-[#007BA7]/40',
  },
];

export const FeaturesSection: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FEATURES.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, paused]);

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + FEATURES.length) % FEATURES.length);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % FEATURES.length);

  // Compute circular offset in [-2, -1, 0, 1, 2]
  const getCircularOffset = (index: number) => {
    const total = FEATURES.length;
    let diff = (index - activeIndex + total) % total;
    if (diff > Math.floor(total / 2)) diff -= total;
    return diff;
  };

  return (
    <section
      id="features"
      className="py-20 sm:py-24 border-t border-[#E2E8F0] dark:border-white/10 scroll-mt-16 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#0A0A0A] dark:text-white sm:text-4xl">
            Everything You Need to Grow, All in One Place.
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            One intelligent platform connecting your learning, skills, career goals, opportunities,
            and collaborations.
          </p>
        </motion.div>

        {/* Circular Orbital Card Stage */}
        <div
          className="relative mt-12 h-[340px] sm:h-[360px] flex items-center justify-center"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            const offset = getCircularOffset(idx);
            const isCenter = offset === 0;

            // Circular arc positioning
            const translateX = offset * 240; // horizontal arc spread
            const translateY = Math.abs(offset) * 18; // subtle vertical curve
            const scale = isCenter ? 1 : Math.abs(offset) === 1 ? 0.86 : 0.72;
            const opacity = isCenter ? 1 : Math.abs(offset) === 1 ? 0.78 : 0.35;
            const zIndex = 30 - Math.abs(offset) * 10;

            return (
              <motion.article
                key={feature.title}
                onClick={() => setActiveIndex(idx)}
                animate={
                  shouldReduceMotion
                    ? { opacity: isCenter ? 1 : 0, scale: isCenter ? 1 : 0.9 }
                    : {
                        x: translateX,
                        y: translateY,
                        scale,
                        opacity,
                        zIndex,
                      }
                }
                transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                style={{ zIndex }}
                className={`absolute w-[290px] sm:w-[340px] cursor-pointer rounded-2xl border p-6 transition-colors select-none ${
                  isCenter
                    ? 'border-[#007BA7]/60 bg-white dark:bg-[#0A0A0A] shadow-[0_16px_50px_-12px_rgba(0,123,167,0.45)] ring-1 ring-[#FF4D8D]/30'
                    : 'border-slate-200/90 bg-white/95 dark:border-white/10 dark:bg-[#0A0A0A]/95 shadow-md'
                }`}
              >
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border bg-gradient-to-br ${feature.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <h3 className="mt-5 font-display text-lg font-bold text-[#0A0A0A] dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* Circular Controls */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous feature"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FFFFFF] text-slate-700 hover:border-[#007BA7] dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-slate-200 dark:hover:border-[#00A8E8] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2">
            {FEATURES.map((f, idx) => (
              <button
                key={f.title}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show ${f.title}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex
                    ? 'w-7 bg-gradient-to-r from-[#007BA7] to-[#FF4D8D]'
                    : 'w-2 bg-slate-300 dark:bg-[#FFFFFF]/20 hover:bg-[#00A8E8]/60'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next feature"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FFFFFF] text-slate-700 hover:border-[#007BA7] dark:border-white/15 dark:bg-[#FFFFFF]/5 dark:text-slate-200 dark:hover:border-[#00A8E8] transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
