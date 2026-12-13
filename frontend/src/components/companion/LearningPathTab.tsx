import React, { useState } from 'react';
import { toast } from 'sonner';
import { Check, Compass, Mic, RotateCcw } from 'lucide-react';
import {
  INITIAL_LEARNING_TOPICS,
  INITIAL_MINI_PROJECTS,
  LEARNING_GOAL_OPTIONS,
  LearningTopic,
  MiniProjectItem,
} from '../../data/academicCompanionMock';

interface LearningPathTabProps {
  onOpenVoice: () => void;
}

export const LearningPathTab: React.FC<LearningPathTabProps> = ({ onOpenVoice }) => {
  const [selectedGoal, setSelectedGoal] = useState('Frontend Development');
  const [customGoal, setCustomGoal] = useState('');
  const [selfLevel, setSelfLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [weeklyTime, setWeeklyTime] = useState('6–8 hours/week');
  const [topics, setTopics] = useState<LearningTopic[]>(INITIAL_LEARNING_TOPICS);
  const [projects, setProjects] = useState<MiniProjectItem[]>(INITIAL_MINI_PROJECTS);

  const completedCount = topics.filter((t) => t.completed).length;
  const progressPct = Math.round((completedCount / topics.length) * 100);

  return (
    <div className="space-y-8">
      {/* Goal Selector & Self-Assessment */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-white/10 dark:bg-[#111111]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold">Build Your Personalized Learning Path</h3>
            <p className="text-xs text-slate-500">
              Self-assessment only — not an independently verified skill evaluation.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenVoice}
            className="btn-secondary-clean px-3 py-1.5 text-xs"
          >
            <Mic className="h-3.5 w-3.5 text-[#FF4D8D]" />
            Ask by Voice
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold mb-1">Learning Goal</label>
            <select
              value={selectedGoal}
              onChange={(e) => {
                setSelectedGoal(e.target.value);
                toast.success(`Learning path updated for ${e.target.value}`);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0A0A0A]"
            >
              {LEARNING_GOAL_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">Custom Goal (optional)</label>
            <input
              type="text"
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              placeholder="e.g., Robotics Software"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">Self-Assessed Level</label>
            <select
              value={selfLevel}
              onChange={(e) =>
                setSelfLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0A0A0A]"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">Weekly Time Available</label>
            <input
              type="text"
              value={weeklyTime}
              onChange={(e) => setWeeklyTime(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/10 text-xs">
          <span>
            <strong>Suggested Start:</strong>{' '}
            {selfLevel === 'Beginner' ? 'Phase 1 – Fundamentals' : 'Phase 2 – Modern Frontend'} for{' '}
            <strong>{customGoal.trim() || selectedGoal}</strong> ({weeklyTime})
          </span>
          <button
            type="button"
            onClick={() => {
              setTopics(INITIAL_LEARNING_TOPICS.map((t) => ({ ...t, completed: false })));
              toast.info('Learning path progress reset.');
            }}
            className="inline-flex items-center gap-1 text-[#FF4D8D] font-semibold hover:underline"
          >
            <RotateCcw className="h-3 w-3" /> Restart Path
          </button>
        </div>
      </section>

      {/* Progress Summary */}
      <section className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold flex items-center gap-1.5">
            <Compass className="h-4 w-4 text-[#007BA7]" />
            Overall Roadmap Progress ({completedCount} / {topics.length} completed)
          </span>
          <span className="font-mono font-bold text-[#007BA7]">{progressPct}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#007BA7] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Connected Personalized Roadmap */}
      <section className="relative space-y-5 border-l-2 border-[#007BA7]/40 pl-6 ml-2">
        {topics.map((topic) => (
          <div key={topic.id} className="relative space-y-1.5 pb-2">
            <span
              className={`absolute -left-[33px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                topic.completed
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-[#007BA7] bg-white dark:bg-[#0A0A0A]'
              }`}
            >
              {topic.completed && <Check className="h-2.5 w-2.5" />}
            </span>

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#007BA7]">
                  {topic.phase} · {topic.difficulty} · {topic.estimatedTime}
                </span>
                <h4 className="font-display text-sm font-bold">{topic.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{topic.description}</p>
                <p className="text-[11px] text-slate-400">Resource: {topic.resource}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setTopics((prev) =>
                    prev.map((t) => (t.id === topic.id ? { ...t, completed: !t.completed } : t))
                  )
                }
                className={
                  topic.completed
                    ? 'btn-secondary-clean px-3.5 py-1.5 text-xs text-emerald-600'
                    : 'btn-midnight-cerulean px-4 py-1.5 text-xs'
                }
              >
                {topic.completed ? 'Completed ✓' : 'Mark Completed'}
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Mini Projects */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10">
        <h3 className="font-display text-lg font-bold">Mini Project Recommendations</h3>
        <div className="divide-y divide-slate-200 dark:divide-white/10">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4"
            >
              <div className="space-y-1">
                <p className="font-display text-sm font-bold">
                  {p.title}{' '}
                  <span className="text-xs font-normal text-slate-400">· {p.difficulty}</span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{p.description}</p>
                <p className="text-[11px] text-slate-500">
                  Skills: {p.skills.join(', ')} · Outcome: {p.outcome}
                </p>
              </div>

              <select
                value={p.status}
                onChange={(e) => {
                  const status = e.target.value as MiniProjectItem['status'];
                  setProjects((prev) =>
                    prev.map((item) => (item.id === p.id ? { ...item, status } : item))
                  );
                  toast.success(`"${p.title}" marked as ${status}.`);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold dark:border-white/15 dark:bg-[#111111]"
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
