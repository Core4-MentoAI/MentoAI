import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Columns,
  Compass,
  FileText,
  Info,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Star,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import {
  CAREER_ASSESSMENT_QUESTIONS,
  CAREER_PATHS,
  CareerPathItem,
  FRONTEND_SKILL_GAP,
  INITIAL_CAREER_GOALS,
  INITIAL_ROADMAP_STAGES,
  INTERVIEW_QUESTIONS,
  PORTFOLIO_CHECKLIST_INITIAL,
  RESUME_CHECKLIST_INITIAL,
  RESUME_IMPROVEMENTS,
  RoadmapStage,
  SavedCareerGoal,
} from '../data/careerGuidanceMock';

type TabKey = 'assessment' | 'explore' | 'roadmap' | 'resume' | 'interview' | 'insights';

export const CareerGuidancePage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>('assessment');

  // Career Assessment state
  const [assessmentIdx, setAssessmentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [assessmentLoading, setAssessmentLoading] = useState(false);
  const [assessmentDone, setAssessmentDone] = useState(false);

  // Career Exploration state
  const [careerQuery, setCareerQuery] = useState('');
  const [viewingCareer, setViewingCareer] = useState<CareerPathItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Career Goals state
  const [goals, setGoals] = useState<SavedCareerGoal[]>(INITIAL_CAREER_GOALS);

  // Selected career for Skill Gap / Roadmap / Insights
  const primaryGoal = goals.find((g) => g.isPrimary) ?? goals[0];
  const [selectedCareerId, setSelectedCareerId] = useState<string>(
    primaryGoal?.careerId ?? 'frontend'
  );
  const selectedCareer = useMemo(
    () => CAREER_PATHS.find((c) => c.id === selectedCareerId) ?? CAREER_PATHS[0],
    [selectedCareerId]
  );

  // Roadmap state
  const [roadmap, setRoadmap] = useState<RoadmapStage[]>(INITIAL_ROADMAP_STAGES);
  const [gapFilter, setGapFilter] = useState<'all' | 'matched' | 'improve' | 'missing'>('all');
  const [expandedGapSkill, setExpandedGapSkill] = useState<string | null>('JavaScript');

  // Resume & Portfolio state
  const [resumeChecklist, setResumeChecklist] = useState(RESUME_CHECKLIST_INITIAL);
  const [portfolioChecklist, setPortfolioChecklist] = useState(PORTFOLIO_CHECKLIST_INITIAL);
  const [resumeModalOpen, setResumeModalOpen] = useState(false);

  // Interview Prep state
  const [intRole, setIntRole] = useState('Frontend Developer');
  const [intType, setIntType] = useState<'Technical' | 'HR' | 'Behavioral'>('Technical');
  const [intDifficulty, setIntDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    'Beginner'
  );
  const [practiceStarted, setPracticeStarted] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);

  const filteredCareers = useMemo(() => {
    const q = careerQuery.trim().toLowerCase();
    return CAREER_PATHS.filter(
      (c) =>
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.requiredSkills.some((s) => s.toLowerCase().includes(q))
    );
  }, [careerQuery]);

  const practiceQuestions = useMemo(() => {
    const exact = INTERVIEW_QUESTIONS.filter(
      (q) => q.role === intRole && q.type === intType && q.difficulty === intDifficulty
    );
    if (exact.length > 0) return exact;
    const byType = INTERVIEW_QUESTIONS.filter((q) => q.type === intType);
    return byType.length > 0 ? byType : INTERVIEW_QUESTIONS.slice(0, 3);
  }, [intRole, intType, intDifficulty]);

  const currentQuestion = practiceQuestions[qIdx] ?? practiceQuestions[0];

  const suggestedCareers = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.values(answers).forEach((tag) => {
      counts[tag] = (counts[tag] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const topIds = sorted.map(([id]) => id);
    const list = topIds
      .map((id) => CAREER_PATHS.find((c) => c.id === id))
      .filter(Boolean) as CareerPathItem[];
    return list.length >= 2 ? list.slice(0, 3) : [CAREER_PATHS[0], CAREER_PATHS[2], CAREER_PATHS[4]];
  }, [answers]);

  const completedRoadmapCount = roadmap.filter((r) => r.completed).length;
  const roadmapPct = Math.round((completedRoadmapCount / roadmap.length) * 100);

  const resumePct = Math.round(
    (resumeChecklist.filter((r) => r.done).length / resumeChecklist.length) * 100
  );

  const handleSubmitAssessment = () => {
    if (Object.keys(answers).length < CAREER_ASSESSMENT_QUESTIONS.length) {
      toast.error('Please answer all questions before submitting.');
      return;
    }
    setAssessmentLoading(true);
    setTimeout(() => {
      setAssessmentLoading(false);
      setAssessmentDone(true);
      toast.success('Illustrative career assessment complete! Sample paths ready.');
    }, 1000);
  };

  const handleAddGoal = (career: CareerPathItem) => {
    if (goals.some((g) => g.careerId === career.id)) {
      toast.info(`${career.title} is already in your career goals.`);
      return;
    }
    const created: SavedCareerGoal = {
      id: `cg-${Date.now()}`,
      careerId: career.id,
      title: career.title,
      targetRole: `${career.title} Intern`,
      preparationProgress: 45,
      skillsRemaining: Math.max(2, career.requiredSkills.length - 2),
      roadmapCompletion: 0,
      lastUpdated: 'Just now',
      isPrimary: false,
    };
    setGoals((prev) => [...prev, created]);
    toast.success(`Added "${career.title}" to My Career Goals!`);
  };

  const handleSetPrimaryGoal = (goalId: string) => {
    const target = goals.find((g) => g.id === goalId);
    setGoals((prev) => prev.map((g) => ({ ...g, isPrimary: g.id === goalId })));
    if (target) {
      setSelectedCareerId(target.careerId);
      toast.success(`Set "${target.title}" as your primary career goal.`);
    }
  };

  const handleRemoveGoal = (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    toast.info('Removed career goal.');
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? prev : [...prev, id]
    );
  };

  const toggleRoadmapStage = (id: string) => {
    setRoadmap((prev) => prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)));
  };

  const tabs: { id: TabKey; label: string }[] = [
    { id: 'assessment', label: 'Assessment & Goals' },
    { id: 'explore', label: 'Explore Careers' },
    { id: 'roadmap', label: 'Skill Gap & Roadmap' },
    { id: 'resume', label: 'Resume & Portfolio' },
    { id: 'interview', label: 'Interview Prep' },
    { id: 'insights', label: 'Career Insights' },
  ];

  const existingSkills = FRONTEND_SKILL_GAP.filter((s) => s.status === 'Matched');
  const improveSkills = FRONTEND_SKILL_GAP.filter((s) => s.status !== 'Matched');

  return (
    <div className="space-y-8">
      {/* 1. Page Header */}
      <section className="flex flex-col justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007BA7] dark:text-[#00A8E8]">
            <Compass className="h-3.5 w-3.5" />
            Primary Goal: {primaryGoal?.title ?? 'Frontend Developer'} · {roadmapPct}% Roadmap Done
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Your AI Career Coach
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Discover your strengths, explore career opportunities, and build a roadmap toward your
            dream career.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className="btn-secondary-clean px-4 py-2.5 text-xs"
          >
            Explore Careers
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('assessment');
              setAssessmentDone(false);
              setAssessmentIdx(0);
            }}
            className="btn-midnight-cerulean px-5 py-2.5 text-xs group"
          >
            <ClipboardCheck className="h-4 w-4 text-[#FF4D8D] group-hover:text-white transition-colors" />
            <span>Start Career Assessment</span>
          </button>
        </div>
      </section>

      {/* Clean Section Tabs */}
      <nav
        aria-label="Career Guidance sections"
        className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-white/10"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-[#007BA7] text-[#007BA7] dark:text-[#00A8E8]'
                : 'border-transparent text-slate-500 hover:text-[#0A0A0A] dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* ================= TAB 1: ASSESSMENT & GOALS ================= */}
      {activeTab === 'assessment' && (
        <div className="space-y-10">
          {/* 2. Career Assessment */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#111111] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold">Discover Your Career Interests</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Answer a few questions to understand your interests, strengths, and preferred
                  working style.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-white/10">
                Illustrative UI Demo
              </span>
            </div>

            {assessmentLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-xs text-slate-500">
                <Loader2 className="h-7 w-7 animate-spin text-[#007BA7]" />
                <span>Analyzing your selections (demo results)...</span>
              </div>
            ) : assessmentDone ? (
              /* 3. Recommended Career Paths */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-base font-bold text-[#007BA7] dark:text-[#00A8E8]">
                    Suggested Career Paths (Sample Results)
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setAssessmentDone(false);
                      setAssessmentIdx(0);
                      setAnswers({});
                    }}
                    className="btn-secondary-clean px-3 py-1 text-xs"
                  >
                    Retake Assessment
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {suggestedCareers.map((career) => (
                    <div
                      key={career.id}
                      className="rounded-2xl border border-slate-200 p-4 space-y-3 dark:border-white/10"
                    >
                      <div>
                        <span className="text-[11px] font-semibold text-[#FF4D8D]">
                          {career.domain}
                        </span>
                        <h5 className="font-display text-base font-bold">{career.title}</h5>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {career.description}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddGoal(career)}
                          className="btn-midnight-cerulean px-3.5 py-1.5 text-[11px]"
                        >
                          Add to My Goals
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewingCareer(career)}
                          className="btn-secondary-clean px-3 py-1.5 text-[11px]"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>
                      Question {assessmentIdx + 1} of {CAREER_ASSESSMENT_QUESTIONS.length}
                    </span>
                    <span className="font-mono">
                      {Math.round(
                        ((assessmentIdx + 1) / CAREER_ASSESSMENT_QUESTIONS.length) * 100
                      )}
                      %
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#007BA7] transition-all"
                      style={{
                        width: `${
                          ((assessmentIdx + 1) / CAREER_ASSESSMENT_QUESTIONS.length) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {(() => {
                  const q = CAREER_ASSESSMENT_QUESTIONS[assessmentIdx];
                  return (
                    <div className="space-y-3">
                      <p className="font-display text-base font-bold">{q.question}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {q.options.map((opt) => {
                          const selected = answers[q.id] === opt.tag;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.tag }))}
                              className={`rounded-xl border px-4 py-3 text-left text-xs font-medium transition-colors ${
                                selected
                                  ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                                  : 'border-slate-200 hover:bg-slate-50 dark:border-white/15 dark:hover:bg-white/5'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    disabled={assessmentIdx === 0}
                    onClick={() => setAssessmentIdx((i) => i - 1)}
                    className="btn-secondary-clean px-4 py-2 text-xs disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {assessmentIdx < CAREER_ASSESSMENT_QUESTIONS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setAssessmentIdx((i) => i + 1)}
                      className="btn-midnight-cerulean px-5 py-2 text-xs"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitAssessment}
                      className="btn-midnight-cerulean px-6 py-2 text-xs"
                    >
                      Submit Assessment
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* 10. My Career Goals */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">My Career Goals ({goals.length})</h3>
              <button
                type="button"
                onClick={() => setActiveTab('explore')}
                className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
              >
                + Add another goal
              </button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-white/10">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold">{goal.title}</span>
                      {goal.isPrimary && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FF4D8D]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#FF4D8D]">
                          <Star className="h-3 w-3 fill-current" /> Primary Goal
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Target: {goal.targetRole} · {goal.skillsRemaining} skills remaining · Updated{' '}
                      {goal.lastUpdated}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {!goal.isPrimary && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimaryGoal(goal.id)}
                        className="btn-secondary-clean px-3 py-1.5 text-xs"
                      >
                        Set Primary
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCareerId(goal.careerId);
                        setActiveTab('roadmap');
                      }}
                      className="btn-midnight-cerulean px-4 py-1.5 text-xs"
                    >
                      View Roadmap
                    </button>
                    {goals.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveGoal(goal.id)}
                        className="text-xs text-[#FF4D8D] hover:underline p-1"
                        aria-label="Remove goal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 2: EXPLORE CAREERS ================= */}
      {activeTab === 'explore' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold">Explore Career Paths</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Illustrative career guides without unsupported salary or employment figures.
              </p>
            </div>
            {compareIds.length >= 2 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="btn-midnight-cerulean px-4 py-2 text-xs"
              >
                <Columns className="h-3.5 w-3.5 text-[#FF4D8D]" />
                Compare Careers ({compareIds.length})
              </button>
            )}
          </div>

          <div className="relative w-full max-w-2xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={careerQuery}
              onChange={(e) => setCareerQuery(e.target.value)}
              placeholder="Search careers by title, domain, or skill..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-white/15 dark:bg-white/5"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredCareers.map((career) => {
              const isCompared = compareIds.includes(career.id);
              return (
                <article
                  key={career.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111111] space-y-4"
                >
                  <div className="space-y-2.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#007BA7]">
                      {career.domain}
                    </span>
                    <h4 className="font-display text-lg font-bold">{career.title}</h4>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {career.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {career.requiredSkills.map((sk) => (
                        <span
                          key={sk}
                          className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium dark:bg-white/10"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-white/10">
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isCompared}
                        onChange={() => toggleCompare(career.id)}
                        className="rounded border-slate-300 text-[#007BA7]"
                      />
                      Compare
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setViewingCareer(career)}
                        className="btn-secondary-clean px-3.5 py-1.5 text-xs"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddGoal(career)}
                        className="btn-midnight-cerulean px-4 py-1.5 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#FF4D8D]" />
                        Add to My Goals
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= TAB 3: SKILL GAP & ROADMAP ================= */}
      {activeTab === 'roadmap' && (
        <div className="space-y-10">
          {/* 5. Skill Gap Analysis — Unique Radar Footprint + Interactive Benchmark Matrix */}
          <section className="space-y-6 pb-8 border-b border-slate-200 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">Understand Your Skill Gaps</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Interactive readiness footprint comparing your Skill Passport (sample data) with{' '}
                  {selectedCareer.title}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/companion')}
                className="btn-midnight-cerulean px-5 py-2 text-xs group"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#FF4D8D] group-hover:text-white transition-colors" />
                <span>Build My Learning Plan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 items-start">
              {/* Left: Live Radar Readiness Footprint */}
              <div className="xl:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111111] space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-sm font-bold">Readiness Footprint</h4>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[#007BA7] dark:text-[#00A8E8]">
                      <span className="h-2 w-2 rounded-full bg-[#00A8E8]" /> You
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#FF4D8D]">
                      <span className="h-2 w-2 rounded-full bg-[#FF4D8D]" /> Target
                    </span>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart
                      data={FRONTEND_SKILL_GAP.map((s) => ({
                        skill: s.skill.split(' ')[0],
                        current: s.currentLevel,
                        target: s.targetLevel,
                      }))}
                    >
                      <PolarGrid stroke="rgba(148,163,184,0.22)" />
                      <PolarAngleAxis
                        dataKey="skill"
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                      />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar
                        name="Role Target"
                        dataKey="target"
                        stroke="#FF4D8D"
                        strokeDasharray="4 4"
                        fill="#FF4D8D"
                        fillOpacity={0.08}
                      />
                      <Radar
                        name="Your Passport"
                        dataKey="current"
                        stroke="#00A8E8"
                        fill="#007BA7"
                        fillOpacity={0.35}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Outer dashed ring shows benchmark target for {selectedCareer.title}. Inner filled
                  shape shows your current sample Skill Passport.
                </p>
              </div>

              {/* Right: Filterable Dual-Marker Skill Bridge Matrix */}
              <div className="xl:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { key: 'all', label: `All (${FRONTEND_SKILL_GAP.length})` },
                      { key: 'matched', label: `Matched (${existingSkills.length})` },
                      {
                        key: 'improve',
                        label: `To Improve (${
                          FRONTEND_SKILL_GAP.filter(
                            (s) =>
                              s.status === 'Needs Improvement' || s.status === 'Needs Development'
                          ).length
                        })`,
                      },
                      {
                        key: 'missing',
                        label: `Missing (${
                          FRONTEND_SKILL_GAP.filter(
                            (s) => s.status === 'Missing' || s.status === 'Not Assessed'
                          ).length
                        })`,
                      },
                    ] as const
                  ).map((pill) => (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setGapFilter(pill.key)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                        gapFilter === pill.key
                          ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                          : 'border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-white/15 dark:text-slate-400 dark:hover:bg-white/5'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111111]">
                  {FRONTEND_SKILL_GAP.filter((s) => {
                    if (gapFilter === 'matched') return s.status === 'Matched';
                    if (gapFilter === 'improve')
                      return s.status === 'Needs Improvement' || s.status === 'Needs Development';
                    if (gapFilter === 'missing')
                      return s.status === 'Missing' || s.status === 'Not Assessed';
                    return true;
                  }).map((sk) => {
                    const delta = sk.currentLevel - sk.targetLevel;
                    const isMatched = sk.status === 'Matched';
                    const isExpanded = expandedGapSkill === sk.skill;
                    return (
                      <div key={sk.skill} className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => setExpandedGapSkill(isExpanded ? null : sk.skill)}
                          className="w-full text-left space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`h-2.5 w-2.5 rounded-full ${
                                  isMatched
                                    ? 'bg-emerald-500'
                                    : sk.currentLevel === 0
                                    ? 'bg-slate-400'
                                    : 'bg-[#FF4D8D]'
                                }`}
                              />
                              <span className="font-display text-sm font-bold">{sk.skill}</span>
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                                {sk.verificationStatus}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs">
                              {sk.priority && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                    sk.priority === 'High'
                                      ? 'bg-[#FF4D8D]/15 text-[#FF4D8D]'
                                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                  }`}
                                >
                                  {sk.priority}
                                </span>
                              )}
                              <span
                                className={`font-mono font-bold ${
                                  delta >= 0
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-[#FF4D8D]'
                                }`}
                              >
                                {delta >= 0 ? 'Target Met' : `${delta}% gap`}
                              </span>
                            </div>
                          </div>

                          {/* Dual-marker benchmark bar */}
                          <div className="relative h-2.5 w-full rounded-full bg-slate-200 dark:bg-white/10">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isMatched
                                  ? 'bg-emerald-500'
                                  : 'bg-gradient-to-r from-[#007BA7] to-[#FF4D8D]'
                              }`}
                              style={{ width: `${sk.currentLevel}%` }}
                            />
                            {/* Vertical Target Benchmark Marker */}
                            <div
                              title={`Target benchmark: ${sk.targetLevel}%`}
                              className="absolute -top-1 h-4 w-[2.5px] rounded-full bg-[#0A0A0A] dark:bg-white ring-2 ring-white dark:ring-[#111111]"
                              style={{ left: `calc(${sk.targetLevel}% - 1px)` }}
                            />
                          </div>
                        </button>

                        {/* Expandable inline action drawer */}
                        {isExpanded && (
                          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-white/[0.04]">
                            <div className="space-y-0.5 text-slate-600 dark:text-slate-300">
                              <p>
                                <strong>Current:</strong> {sk.currentLevel}% ·{' '}
                                <strong>Target:</strong> {sk.targetLevel}% ·{' '}
                                <strong>Evidence:</strong> {sk.evidence || 'None attached'}
                              </p>
                              {sk.suggestedAction && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  Next step: {sk.suggestedAction}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => navigate(isMatched ? '/passport' : '/passport')}
                              className="btn-secondary-clean px-3 py-1 text-[11px] shrink-0"
                            >
                              {isMatched ? 'View Evidence' : 'Add Evidence →'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 6. Personalized Career Roadmap (Connected Timeline) */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">
                  Your Career Roadmap — {selectedCareer.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Follow a structured path from your current skill level to your career goal.
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-[#007BA7] dark:text-[#00A8E8]">
                {completedRoadmapCount} / {roadmap.length} Stages Complete ({roadmapPct}%)
              </span>
            </div>

            <div className="relative space-y-6 border-l-2 border-[#007BA7]/40 pl-6 ml-3">
              {roadmap.map((stage) => (
                <div key={stage.id} className="relative space-y-2.5 pb-4">
                  <span
                    className={`absolute -left-[33px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                      stage.completed
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-[#007BA7] bg-white dark:bg-[#0A0A0A]'
                    }`}
                  >
                    {stage.completed && <Check className="h-2.5 w-2.5" />}
                  </span>

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#007BA7]">
                        {stage.stage}
                      </span>
                      <h4 className="font-display text-base font-bold">{stage.title}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {stage.objective}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleRoadmapStage(stage.id)}
                        className="btn-secondary-clean px-3 py-1.5 text-xs"
                      >
                        {stage.completed ? 'Mark Incomplete' : 'Mark Completed'}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/companion')}
                        className="btn-midnight-cerulean px-4 py-1.5 text-xs"
                      >
                        Start Learning
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {stage.topics.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium dark:bg-white/10"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500">
                    <strong>Recommended Project:</strong> {stage.recommendedProject}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 4: RESUME & PORTFOLIO ================= */}
      {activeTab === 'resume' && (
        <section className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold">Build Your Professional Profile</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sample checklist to help prepare your resume and portfolio for {selectedCareer.title}.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/passport')}
                className="btn-secondary-clean px-4 py-2 text-xs"
              >
                Edit Profile
              </button>
              <button
                type="button"
                onClick={() => setResumeModalOpen(true)}
                className="btn-midnight-cerulean px-5 py-2 text-xs"
              >
                <FileText className="h-3.5 w-3.5 text-[#FF4D8D]" />
                View Resume
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Resume Checklist */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <h4 className="font-display text-sm font-bold">Resume Completeness Checklist</h4>
                <span className="font-mono font-bold text-[#007BA7]">{resumePct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#007BA7] transition-all"
                  style={{ width: `${resumePct}%` }}
                />
              </div>
              <div className="space-y-2 pt-2">
                {resumeChecklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-2.5 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() =>
                        setResumeChecklist((prev) =>
                          prev.map((r) => (r.id === item.id ? { ...r, done: !r.done } : r))
                        )
                      }
                      className="rounded border-slate-300 text-[#007BA7]"
                    />
                    <span className={item.done ? 'line-through text-slate-400' : ''}>
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Portfolio Checklist & Improve Suggestions */}
            <div className="space-y-6">
              <div className="space-y-2.5">
                <h4 className="font-display text-sm font-bold">Portfolio Checklist</h4>
                {portfolioChecklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-2.5 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() =>
                        setPortfolioChecklist((prev) =>
                          prev.map((p) => (p.id === item.id ? { ...p, done: !p.done } : p))
                        )
                      }
                      className="rounded border-slate-300 text-[#007BA7]"
                    />
                    <span className={item.done ? 'line-through text-slate-400' : ''}>
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-white/10">
                <h4 className="font-display text-sm font-bold">Improve Your Resume</h4>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {RESUME_IMPROVEMENTS.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#007BA7] shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= TAB 5: INTERVIEW PREP ================= */}
      {activeTab === 'interview' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold">Prepare for Your Next Interview</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Practice role-specific questions with predefined demo feedback (not a real AI
                evaluation).
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-white/10">
              UI Demonstration
            </span>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1">Career Role</label>
              <select
                value={intRole}
                onChange={(e) => setIntRole(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-[#111111]"
              >
                {CAREER_PATHS.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">Interview Type</label>
              <select
                value={intType}
                onChange={(e) => setIntType(e.target.value as 'Technical' | 'HR' | 'Behavioral')}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-[#111111]"
              >
                <option value="Technical">Technical</option>
                <option value="HR">HR</option>
                <option value="Behavioral">Behavioral</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">Difficulty</label>
              <select
                value={intDifficulty}
                onChange={(e) =>
                  setIntDifficulty(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-[#111111]"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setPracticeStarted(true);
                setQIdx(0);
                setUserAnswer('');
                setShowFeedback(false);
              }}
              className="btn-midnight-cerulean px-5 py-2 text-xs"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#FF4D8D]" />
              Start Practice
            </button>
          </div>

          {practiceStarted && currentQuestion && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-white/10 dark:bg-[#111111]">
              <div className="flex justify-between text-xs text-slate-500">
                <span>
                  Question {qIdx + 1} of {practiceQuestions.length} · {currentQuestion.type} ·{' '}
                  {currentQuestion.difficulty}
                </span>
              </div>

              <h4 className="font-display text-lg font-bold">{currentQuestion.question}</h4>

              <textarea
                rows={4}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm dark:border-white/15 dark:bg-white/5"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={qIdx === 0}
                    onClick={() => {
                      setQIdx((i) => i - 1);
                      setShowFeedback(false);
                      setUserAnswer('');
                    }}
                    className="btn-secondary-clean px-4 py-2 text-xs disabled:opacity-40"
                  >
                    Previous Question
                  </button>
                  <button
                    type="button"
                    disabled={qIdx >= practiceQuestions.length - 1}
                    onClick={() => {
                      setQIdx((i) => i + 1);
                      setShowFeedback(false);
                      setUserAnswer('');
                    }}
                    className="btn-secondary-clean px-4 py-2 text-xs disabled:opacity-40"
                  >
                    Next Question
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!userAnswer.trim()) {
                      toast.error('Please write a brief answer before submitting.');
                      return;
                    }
                    setShowFeedback(true);
                  }}
                  className="btn-midnight-cerulean px-5 py-2 text-xs"
                >
                  Submit Answer
                </button>
              </div>

              {showFeedback && (
                <div className="rounded-xl border border-[#007BA7]/30 bg-[#007BA7]/5 p-4 text-xs space-y-2">
                  <p className="font-bold text-[#007BA7] dark:text-[#38BDF8]">
                    Sample Feedback (Predefined Demo)
                  </p>
                  <p>
                    <strong>Relevance:</strong> {currentQuestion.sampleFeedback.relevance}
                  </p>
                  <p>
                    <strong>Key Concepts:</strong>{' '}
                    {currentQuestion.sampleFeedback.coveredConcepts.join(', ')}
                  </p>
                  <p>
                    <strong>Areas to Improve:</strong>{' '}
                    {currentQuestion.sampleFeedback.improvements.join(' ')}
                  </p>
                  <p>
                    <strong>Suggested Points:</strong>{' '}
                    {currentQuestion.sampleFeedback.suggestedPoints.join(' ')}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ================= TAB 6: CAREER INSIGHTS (Editorial Role Blueprint) ================= */}
      {activeTab === 'insights' && (
        <section className="space-y-8">
          {/* Top Editorial Role Strip */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#007BA7]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#007BA7] dark:text-[#38BDF8]">
                  {selectedCareer.domain}
                </span>
                <span className="text-[11px] text-slate-400">
                  Source: {selectedCareer.sourceLabel} · Updated {selectedCareer.lastUpdated}
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {selectedCareer.title} Blueprint
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
                {selectedCareer.description}
              </p>
            </div>

            <select
              value={selectedCareerId}
              onChange={(e) => setSelectedCareerId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold dark:border-white/15 dark:bg-[#111111] self-start sm:self-end"
            >
              {CAREER_PATHS.map((c) => (
                <option key={c.id} value={c.id}>
                  Switch Role: {c.title}
                </option>
              ))}
            </select>
          </div>

          {/* Asymmetric Split Blueprint (No Repetitive Box Grid) */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left: Numbered Responsibilities + Entry Readiness */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#007BA7] dark:text-[#00A8E8]">
                  Common Responsibilities
                </h4>
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {selectedCareer.responsibilities.map((r, i) => (
                    <div key={r} className="flex items-start gap-4 py-3.5">
                      <span className="font-mono text-sm font-bold text-[#FF4D8D] shrink-0">
                        0{i + 1}
                      </span>
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {r}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/10">
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
                  Entry-Level Expectations
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {selectedCareer.entryQualifications.map((q) => (
                    <div
                      key={q}
                      className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#007BA7] shrink-0 mt-0.5" />
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Visual Career Progression Ladder */}
            <div className="lg:col-span-5 space-y-4 lg:border-l lg:border-slate-200 lg:dark:border-white/10 lg:pl-8">
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#FF4D8D]">
                Career Progression Ladder
              </h4>
              <div className="relative space-y-5 border-l-2 border-gradient-to-b from-[#007BA7] to-[#FF4D8D] border-[#007BA7]/40 pl-6 ml-2">
                {selectedCareer.careerGrowth.map((g, i) => (
                  <div key={g} className="relative space-y-1">
                    <span
                      className={`absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full border-2 ${
                        i === selectedCareer.careerGrowth.length - 1
                          ? 'border-[#FF4D8D] bg-[#FF4D8D]'
                          : 'border-[#007BA7] bg-white dark:bg-[#0A0A0A]'
                      }`}
                    />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Track {i + 1}
                    </span>
                    <p className="font-display text-sm font-bold text-[#0A0A0A] dark:text-white">
                      {g}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Suggested Ramp Timeline
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {selectedCareer.learningRequirements}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Core Tech Stack Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-8 border-t border-slate-200 dark:border-white/10">
            <div className="space-y-3">
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-400">
                Core Tools &amp; Technologies
              </h4>
              <div className="flex flex-wrap gap-3">
                {selectedCareer.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:border-[#007BA7] hover:text-[#007BA7] dark:border-white/15 dark:bg-[#111111] dark:text-slate-100 dark:hover:border-[#00A8E8] transition-colors"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/internships')}
              className="btn-midnight-cerulean px-7 py-3.5 text-sm shrink-0 group"
            >
              <span>Explore Matching Internships</span>
              <ArrowRight className="h-4 w-4 text-[#FF4D8D] group-hover:text-white transition-colors" />
            </button>
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0" />
            Illustrative educational overview; no live labor-market statistics or unverified salary
            claims are included.
          </p>
        </section>
      )}

      {/* Career Detail Side Panel */}
      {viewingCareer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ x: 340, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-lg bg-white dark:bg-[#0A0A0A] border-l border-slate-200 dark:border-white/10 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#007BA7]">
                  {viewingCareer.domain}
                </span>
                <h3 className="font-display text-xl font-bold">{viewingCareer.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingCareer(null)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {viewingCareer.description}
            </p>
            <div className="space-y-2 text-xs">
              <p className="font-bold">Typical Responsibilities</p>
              {viewingCareer.responsibilities.map((r) => (
                <p key={r} className="text-slate-600 dark:text-slate-400">
                  • {r}
                </p>
              ))}
            </div>
            <div className="space-y-2 text-xs">
              <p className="font-bold">Entry-Level Qualifications</p>
              {viewingCareer.entryQualifications.map((q) => (
                <p key={q} className="text-slate-600 dark:text-slate-400">
                  • {q}
                </p>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => setViewingCareer(null)}
                className="btn-secondary-clean px-4 py-2 text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  handleAddGoal(viewingCareer);
                  setViewingCareer(null);
                }}
                className="btn-midnight-cerulean px-5 py-2 text-xs"
              >
                Add to My Goals
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Compare Careers Modal */}
      {compareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <h3 className="font-display text-lg font-bold">Compare Career Paths</h3>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {CAREER_PATHS.filter((c) => compareIds.includes(c.id)).map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200 p-4 space-y-2.5 dark:border-white/10"
                >
                  <h4 className="font-display text-sm font-bold">{c.title}</h4>
                  <p>
                    <strong>Skills:</strong> {c.requiredSkills.join(', ')}
                  </p>
                  <p>
                    <strong>Learning Path:</strong> {c.learningRequirements}
                  </p>
                  <p>
                    <strong>Entry-Level:</strong> {c.entryQualifications[0]}
                  </p>
                  <p>
                    <strong>Growth:</strong> {c.careerGrowth[0]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* View Resume Preview Modal */}
      {resumeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <h3 className="font-display text-base font-bold">Sample Resume Preview</h3>
              <button
                type="button"
                onClick={() => setResumeModalOpen(false)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 text-xs space-y-2 dark:bg-white/5">
              <p className="font-display text-base font-bold">Aarav Sharma</p>
              <p className="text-slate-500">
                B.Tech Computer Science &amp; Engineering · Target: {selectedCareer.title}
              </p>
              <p>
                <strong>Note:</strong> Sample UI preview only — not a verified or generated
                official resume file.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setResumeModalOpen(false)}
                className="btn-midnight-cerulean px-5 py-2 text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
