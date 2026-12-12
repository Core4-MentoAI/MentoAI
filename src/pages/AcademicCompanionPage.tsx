import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Building2,
  Compass,
  FlaskConical,
  Mic,
  Upload,
} from 'lucide-react';
import { StudyAssistantTab } from '../components/companion/StudyAssistantTab';
import { LearningPathTab } from '../components/companion/LearningPathTab';
import { CampusCompanionTab } from '../components/companion/CampusCompanionTab';
import { VoiceAssistantTab } from '../components/companion/VoiceAssistantTab';

type CompanionTab = 'study' | 'path' | 'campus' | 'voice';

interface TabMeta {
  id: CompanionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  welcome: string;
  description: string;
  actionLabel: string;
  targetTab?: CompanionTab;
}

const TABS: TabMeta[] = [
  {
    id: 'study',
    label: 'Study Assistant',
    icon: BookOpen,
    welcome: 'Ready for a focused study session?',
    description:
      'Upload notes, ask doubts with source distinction, generate summaries, flashcards, quizzes, and plan exams.',
    actionLabel: 'Try Voice Mode',
    targetTab: 'voice',
  },
  {
    id: 'path',
    label: 'My Learning Path',
    icon: Compass,
    welcome: 'Keep building toward your goal.',
    description:
      'Choose a skill goal, complete a quick self-assessment, follow a 4-phase roadmap, and track mini projects.',
    actionLabel: 'Ask by Voice',
    targetTab: 'voice',
  },
  {
    id: 'campus',
    label: 'Campus Companion',
    icon: Building2,
    welcome: 'Stay connected with campus life.',
    description:
      'Ask campus questions, explore facilities, student services, clubs, events, and searchable announcements.',
    actionLabel: 'Ask Campus by Voice',
    targetTab: 'voice',
  },
  {
    id: 'voice',
    label: 'Voice Assistant',
    icon: Mic,
    welcome: 'Speak naturally with MentoAI.',
    description:
      'Preview multilingual voice interaction in English, Hindi, or Odia with editable transcription and text fallback.',
    actionLabel: 'Back to Study Assistant',
    targetTab: 'study',
  },
];

export const AcademicCompanionPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CompanionTab>('study');
  const current = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-6 dark:border-white/10">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
            <FlaskConical className="h-3.5 w-3.5 text-[#FF4D8D]" />
            Frontend UI Demonstration · Illustrative mock data
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Academic Companion
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Your personal AI-powered study partner for learning smarter, building skills, and
            staying connected with your campus.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab(current.targetTab ?? 'voice')}
          className="btn-midnight-cerulean shrink-0 px-5 py-2.5 text-sm"
        >
          {activeTab === 'voice' ? (
            <Upload className="h-4 w-4 text-[#FF4D8D]" />
          ) : (
            <Mic className="h-4 w-4 text-[#FF4D8D]" />
          )}
          {current.actionLabel}
        </button>
      </div>

      {/* Main 4 Navigation Tabs */}
      <div
        role="tablist"
        aria-label="AI Academic Companion Sections"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-white/10"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-[#111D26] text-white border border-[#007BA7] shadow-[0_0_14px_rgba(0,123,167,0.22)]'
                  : 'border border-slate-200 bg-transparent text-slate-600 hover:border-[#007BA7]/50 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${isActive ? 'text-[#FF4D8D]' : 'text-[#007BA7] dark:text-[#00A8E8]'}`}
              />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Contextual Intro Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-5 py-3.5 dark:border-white/10 dark:bg-[#111111]/80">
        <div className="space-y-0.5">
          <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
            {current.welcome}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{current.description}</p>
        </div>
        {activeTab !== 'voice' && (
          <button
            type="button"
            onClick={() => setActiveTab('voice')}
            className="btn-secondary-clean shrink-0 px-3.5 py-1.5 text-xs"
          >
            <Mic className="h-3.5 w-3.5 text-[#FF4D8D]" />
            Open Voice Assistant
          </button>
        )}
      </div>

      {/* Active Section */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        {activeTab === 'study' && <StudyAssistantTab onOpenVoice={() => setActiveTab('voice')} />}
        {activeTab === 'path' && <LearningPathTab onOpenVoice={() => setActiveTab('voice')} />}
        {activeTab === 'campus' && <CampusCompanionTab onOpenVoice={() => setActiveTab('voice')} />}
        {activeTab === 'voice' && <VoiceAssistantTab />}
      </motion.div>
    </div>
  );
};
