import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { EligibilityStatus, InternshipListing } from '../../data/internshipMatchingMock';

interface MatchDetailsDrawerProps {
  listing: InternshipListing | null;
  onClose: () => void;
  onExploreResources: () => void;
}

const ELIGIBILITY_STYLE: Record<
  EligibilityStatus,
  { icon: React.ComponentType<{ className?: string }>; cls: string }
> = {
  Eligible: {
    icon: CheckCircle2,
    cls: 'text-emerald-600 bg-emerald-500/15 dark:text-emerald-400',
  },
  'Not Eligible': {
    icon: XCircle,
    cls: 'text-[#FF4D8D] bg-[#FF4D8D]/15',
  },
  'Needs Confirmation': {
    icon: AlertCircle,
    cls: 'text-amber-600 bg-amber-500/15 dark:text-amber-400',
  },
  'Information Missing': {
    icon: HelpCircle,
    cls: 'text-slate-600 bg-slate-200/70 dark:text-slate-300 dark:bg-white/10',
  },
};

export const MatchDetailsDrawer: React.FC<MatchDetailsDrawerProps> = ({
  listing,
  onClose,
  onExploreResources,
}) => {
  if (!listing) return null;

  const circumference = 2 * Math.PI * 42;
  const strokeOffset = circumference - (listing.compatibilityScore / 100) * circumference;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Internship Match Details"
    >
      <motion.div
        initial={{ x: 360, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.22 }}
        className="w-full max-w-xl bg-white dark:bg-[#0A0A0A] border-l border-slate-200 dark:border-white/10 h-full overflow-y-auto p-6 space-y-6 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${listing.logoBg}`}
            >
              {listing.logoInitials}
            </div>
            <div>
              <h3 className="font-display text-lg font-bold">{listing.role}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {listing.company} · {listing.location} ({listing.workMode}) · {listing.stipend}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close match details"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* A. Match Score */}
        <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-white/[0.02]">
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
                stroke="#007BA7"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                fill="none"
              />
            </svg>
            <div className="absolute text-center">
              <span className="font-display text-xl font-extrabold">
                {listing.compatibilityScore}%
              </span>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-[#007BA7] dark:text-[#00A8E8]">
                Match
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            This score represents how closely your current profile matches the listed opportunity.
            It does <strong>not</strong> guarantee selection.
          </p>
        </div>

        {/* B. Matched Requirements */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Matched Requirements ({listing.matchedRequirements.length})
          </h4>
          <div className="space-y-2">
            {listing.matchedRequirements.map((req) => (
              <div
                key={req.skill}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-xs dark:border-white/10"
              >
                <span className="font-semibold">{req.skill}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#007BA7]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#007BA7] dark:text-[#38BDF8]">
                  <CheckCircle2 className="h-3 w-3" />
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* C. Missing Requirements */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Missing Requirements ({listing.missingRequirements.length})
            </h4>
            <button
              type="button"
              onClick={onExploreResources}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Explore Learning Resources
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {listing.missingRequirements.map((miss) => (
              <span
                key={miss}
                className="rounded-full border border-[#FF4D8D]/35 bg-[#FF4D8D]/10 px-3 py-1 text-xs font-medium text-[#FF4D8D]"
              >
                {miss}
              </span>
            ))}
          </div>
        </div>

        {/* D. Eligibility Checklist */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Eligibility Checklist
          </h4>
          <div className="divide-y divide-slate-200 dark:divide-white/10 rounded-2xl border border-slate-200 dark:border-white/10">
            {listing.eligibilityChecks.map((chk) => {
              const cfg = ELIGIBILITY_STYLE[chk.status];
              const Icon = cfg.icon;
              return (
                <div
                  key={chk.label}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold">{chk.label}</p>
                    <p className="text-[11px] text-slate-500">{chk.requirement}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${cfg.cls}`}
                  >
                    <Icon className="h-3 w-3" />
                    {chk.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* E. Match Explanation */}
        <div className="space-y-2 rounded-2xl border border-slate-200 p-4 dark:border-white/10">
          <h4 className="font-display text-sm font-bold flex items-center gap-1.5">
            <Info className="h-4 w-4 text-[#007BA7]" />
            Why this internship matches you
          </h4>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <strong>Confirmed Alignment:</strong> {listing.explanation.confirmed}
          </p>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            <strong>Incomplete / Unverified:</strong> {listing.explanation.incomplete}
          </p>
        </div>

        {/* F. Listing Information */}
        <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/10 text-xs">
          <div className="grid grid-cols-2 gap-2 text-slate-500 dark:text-slate-400">
            <p>
              <strong>Source:</strong> {listing.listingSource}
            </p>
            <p>
              <strong>Posted:</strong> {listing.postedDate}
            </p>
            <p>
              <strong>Updated:</strong> {listing.lastUpdated}
            </p>
            <p>
              <strong>Deadline:</strong> {listing.deadline}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary-clean px-5 py-2 text-xs">
              Close
            </button>
            <a
              href={listing.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-midnight-cerulean px-6 py-2 text-xs group"
            >
              <span>Apply Now</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#FF4D8D] group-hover:text-white transition-colors" />
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
