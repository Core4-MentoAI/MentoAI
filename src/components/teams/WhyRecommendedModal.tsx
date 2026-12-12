import React from 'react';
import { motion } from 'framer-motion';
import { Info, Shield, Sparkles, UserPlus, X } from 'lucide-react';
import { RecommendedStudent } from '../../data/teamBuilderMock';

interface WhyRecommendedModalProps {
  student: RecommendedStudent | null;
  onClose: () => void;
  onRequestConnect: (student: RecommendedStudent) => void;
}

export const WhyRecommendedModal: React.FC<WhyRecommendedModalProps> = ({
  student,
  onClose,
  onRequestConnect,
}) => {
  if (!student) return null;

  const breakdownRows = [
    { label: 'Required Skill Match', value: student.matchBreakdown.requiredSkill },
    { label: 'Interest Alignment', value: student.matchBreakdown.interest },
    { label: 'Availability Compatibility', value: student.matchBreakdown.availability },
    { label: 'Experience Relevance', value: student.matchBreakdown.experience },
    { label: 'Role Compatibility', value: student.matchBreakdown.role },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Why Recommended"
    >
      <motion.div
        initial={{ x: 360, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.22 }}
        className="w-full max-w-xl bg-white dark:bg-[#0A0A0A] border-l border-slate-200 dark:border-white/10 h-full overflow-y-auto p-6 space-y-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#007BA7] to-[#FF4D8D] text-sm font-bold text-white">
              {student.initials}
            </div>
            <div>
              <h3 className="font-display text-lg font-bold">{student.name}</h3>
              <p className="text-xs text-slate-500">
                {student.preferredRole} · {student.college} ({student.yearAndBranch})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Why this student is recommended */}
        <div className="rounded-2xl border border-[#007BA7]/30 bg-[#007BA7]/5 p-4 space-y-2">
          <h4 className="font-display text-sm font-bold flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-[#FF4D8D]" />
            Why this student is recommended
          </h4>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {student.whyRecommended}
          </p>
        </div>

        {/* Contribution to Team */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Contribution to Team
          </h4>
          <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5 text-xs dark:border-white/10">
            <p>
              <strong>Role they can fill:</strong> {student.contributionToTeam.fillsRole}
            </p>
            <p>
              <strong>Skills they contribute:</strong>{' '}
              {student.contributionToTeam.contributesSkills.join(', ')}
            </p>
            <p>
              <strong>Already covered by team:</strong>{' '}
              {student.contributionToTeam.alreadyCovered.length
                ? student.contributionToTeam.alreadyCovered.join(', ')
                : 'None (100% complementary)'}
            </p>
            <p className="text-[#FF4D8D]">
              <strong>Remaining skill gaps after adding:</strong>{' '}
              {student.contributionToTeam.remainingGaps.join(', ')}
            </p>
          </div>
        </div>

        {/* Team Compatibility Overview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Team Compatibility Overview
            </h4>
            <span className="font-display text-sm font-bold text-[#007BA7] dark:text-[#00A8E8]">
              {student.compatibilityScore}% Illustrative Fit
            </span>
          </div>

          <div className="space-y-2.5">
            {breakdownRows.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{row.label}</span>
                  <span className="font-mono font-semibold">{row.value}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#007BA7]"
                    style={{ width: `${row.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            Compatibility scores are estimates of project fit, not guarantees of successful
            collaboration.
          </p>
        </div>

        {/* Privacy & Opt-in Connect */}
        <div className="rounded-2xl border border-slate-200 p-4 text-xs space-y-2 dark:border-white/10">
          <p className="font-semibold flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-[#007BA7]" />
            Privacy-First Opt-In
          </p>
          <p className="text-slate-500 dark:text-slate-400">
            Private contact details are hidden until {student.name} explicitly accepts your
            connection request.
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
          <button type="button" onClick={onClose} className="btn-secondary-clean px-5 py-2 text-xs">
            Close
          </button>
          <button
            type="button"
            disabled={student.connectionStatus !== 'None'}
            onClick={() => onRequestConnect(student)}
            className="btn-midnight-cerulean px-5 py-2 text-xs group"
          >
            <UserPlus className="h-3.5 w-3.5 text-[#FF4D8D] group-hover:text-white transition-colors" />
            <span>
              {student.connectionStatus === 'None'
                ? 'Request to Connect'
                : student.connectionStatus}
            </span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
