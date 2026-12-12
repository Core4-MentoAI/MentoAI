import React from 'react';
import { CheckCircle2, CircleDashed, FileCheck2, ShieldCheck } from 'lucide-react';
import { PassportVerificationStatus } from '../../data/skillPassportMock';

const STATUS_CONFIG: Record<
  PassportVerificationStatus,
  {
    icon: React.ComponentType<{ className?: string }>;
    tooltip: string;
    classes: string;
  }
> = {
  'Self-reported': {
    icon: CircleDashed,
    tooltip: 'The student has manually added the skill. No supporting evidence has been attached yet.',
    classes:
      'border-slate-300 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-300',
  },
  'Evidence attached': {
    icon: FileCheck2,
    tooltip:
      'Supporting documents or project links have been provided. Evidence has not necessarily been independently validated.',
    classes:
      'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300',
  },
  'Assessment completed': {
    icon: CheckCircle2,
    tooltip: 'The student has completed an assessment related to the skill.',
    classes:
      'border-[#007BA7]/40 bg-[#007BA7]/10 text-[#007BA7] dark:border-[#00A8E8]/40 dark:bg-[#007BA7]/20 dark:text-[#38BDF8]',
  },
  'Independently verified': {
    icon: ShieldCheck,
    tooltip:
      'The skill has been confirmed by a recognized institution, issuer, or authorized verifier.',
    classes:
      'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
};

export const SkillStatusBadge: React.FC<{ status: PassportVerificationStatus }> = ({ status }) => {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;

  return (
    <span
      title={cfg.tooltip}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap cursor-help ${cfg.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};
