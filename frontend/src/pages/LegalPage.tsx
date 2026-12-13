import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { SkillBridgeLogo } from '../components/SkillBridgeLogo';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

const PRIVACY_SECTIONS = [
  {
    title: '1. Account & Platform Data',
    body: 'When you sign up, profile details, skills, evidence records, goals, matches, teams, and uploaded document text are sent to the CareerBridge backend for the requested feature. Uploaded files use the backend storage configured by the service operator. Your bearer token is stored in browser localStorage or sessionStorage according to the remember-me choice.',
  },
  {
    title: '2. AI Provider Data',
    body: 'Gemini is disabled by default. If the backend operator enables it, only requested AI actions send relevant document text or limited skill, career, opportunity, or project context to Google Gemini. Avoid sending sensitive material. Provider terms and retention can depend on the Google API tier and account configuration.',
  },
  {
    title: '3. Student Privacy & Evidence',
    body: 'TeamSync discovery is opt-in. Recommendations share a student identifier and complementary skill names, not email addresses. Uploaded evidence remains pending review and is not automatically treated as verified skill proficiency.',
  },
  {
    title: '4. Local Preferences & Limitations',
    body: 'Theme and notification preferences are stored locally in this browser. The current backend does not provide a self-service account or uploaded-file deletion endpoint, and the in-app support form is a frontend demonstration that does not send messages.',
  },
];

const TERMS_SECTIONS = [
  {
    title: '1. Connected Features & Demonstrations',
    body: 'Authentication, profile, skills, evidence, career goals, roadmap tasks, internship search, TeamSync, and document upload use the CareerBridge API. Some landing-page illustrations, campus content, notifications, and secondary preview screens use clearly labeled sample data.',
  },
  {
    title: '2. Skill Verification Honesty',
    body: 'Self-reported skills and uploaded files are not automatically treated as independently verified credentials. Uploaded evidence can remain pending review; AI output never verifies a skill.',
  },
  {
    title: '3. Internship & Career Guidance',
    body: 'Career roadmaps and compatibility calculations are deterministic educational guides, not trained predictions. Internship records can be historical and may not represent open vacancies. Scores do not guarantee internship selection, employment, or salary outcomes.',
  },
  {
    title: '4. Respectful Student Collaboration',
    body: 'Students using Team Builder and Academic Companion agree to communicate respectfully, respect peer privacy, and verify official academic or campus notices through their institution.',
  },
];

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const navigate = useNavigate();
  const isPrivacy = mode === 'privacy';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <div className="min-h-screen bg-[#E9EFF5] text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-300/70 bg-[#F3F6FA]/90 backdrop-blur-md dark:border-white/10 dark:bg-[#0A0A0A]/90">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-8">
          <button type="button" onClick={() => navigate('/')} aria-label="MentoAI Home">
            <SkillBridgeLogo compact={false} />
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary-clean px-4 py-1.5 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Go Back
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-8 space-y-8">
        <div className="space-y-3 border-b border-slate-300/70 pb-6 dark:border-white/10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#007BA7]/10 px-3 py-1 text-xs font-semibold text-[#007BA7] dark:text-[#00A8E8]">
            {isPrivacy ? (
              <ShieldCheck className="h-3.5 w-3.5 text-[#FF4D8D]" />
            ) : (
              <FileText className="h-3.5 w-3.5 text-[#FF4D8D]" />
            )}
            Last updated: December 2026
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isPrivacy
              ? 'How MentoAI handles your preferences, privacy controls, and local demo data.'
              : 'Guidelines for using the MentoAI student platform prototype.'}
          </p>
        </div>

        <div className="divide-y divide-slate-300/70 rounded-2xl border border-slate-300/70 bg-[#F8FAFC] dark:divide-white/10 dark:border-white/10 dark:bg-[#111111]">
          {sections.map((sec) => (
            <section key={sec.title} className="p-6 sm:p-7 space-y-2">
              <h2 className="font-display text-lg font-bold">{sec.title}</h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-midnight-cerulean px-5 py-2 text-xs"
          >
            Back to Home
          </button>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="btn-secondary-clean px-5 py-2 text-xs"
          >
            Contact Support
          </button>
        </div>
      </main>
    </div>
  );
};
