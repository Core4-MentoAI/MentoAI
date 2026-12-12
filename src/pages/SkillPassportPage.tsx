import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  Plus,
  ScanSearch,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AISkillSuggestion,
  EvidenceType,
  INITIAL_PASSPORT_EVIDENCE,
  INITIAL_PASSPORT_PROFILE,
  INITIAL_PASSPORT_SKILLS,
  MOCK_AI_SUGGESTIONS,
  PassportEvidence,
  PassportProfile,
  PassportSkill,
  PassportSkillCategory,
  PassportVerificationStatus,
  ProficiencyLevel,
} from '../data/skillPassportMock';
import { SkillStatusBadge } from '../components/passport/SkillStatusBadge';
import { AddEvidenceModal } from '../components/passport/AddEvidenceModal';

const CATEGORIES: ('All' | PassportSkillCategory)[] = [
  'All',
  'Programming Languages',
  'Web Development',
  'Database Management',
  'Tools & Technologies',
  'Core Computer Science',
  'Soft Skills',
];

const STATUSES: ('All' | PassportVerificationStatus)[] = [
  'All',
  'Self-reported',
  'Evidence attached',
  'Assessment completed',
  'Independently verified',
];

export const SkillPassportPage: React.FC = () => {
  const [profile, setProfile] = useState<PassportProfile>(INITIAL_PASSPORT_PROFILE);
  const [skills, setSkills] = useState<PassportSkill[]>(INITIAL_PASSPORT_SKILLS);
  const [evidence, setEvidence] = useState<PassportEvidence[]>(INITIAL_PASSPORT_EVIDENCE);
  const [suggestions, setSuggestions] = useState<AISkillSuggestion[]>(MOCK_AI_SUGGESTIONS);

  // Filters & sorting
  const [skillQuery, setSkillQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PassportSkillCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | PassportVerificationStatus>('All');
  const [sortBy, setSortBy] = useState<'recent' | 'proficiency'>('recent');

  const [evTypeFilter, setEvTypeFilter] = useState<'All' | EvidenceType>('All');
  const [evStatusFilter, setEvStatusFilter] = useState<'All' | PassportVerificationStatus>('All');

  // Modals & drawers
  const [addEvidenceOpen, setAddEvidenceOpen] = useState(false);
  const [evidenceDefaultSkill, setEvidenceDefaultSkill] = useState<string | undefined>(undefined);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [viewingEvidence, setViewingEvidence] = useState<PassportEvidence | null>(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [previewPassportOpen, setPreviewPassportOpen] = useState(false);
  const [addSkillOpen, setAddSkillOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'skill' | 'evidence';
    id: string;
    label: string;
  } | null>(null);

  // AI scanning demo state
  const [scanningAI, setScanningAI] = useState(false);
  const [editingSuggestionId, setEditingSuggestionId] = useState<string | null>(null);
  const [editedSuggestionName, setEditedSuggestionName] = useState('');

  // Add/Edit Skill form state
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCat, setNewSkillCat] = useState<PassportSkillCategory>('Programming Languages');
  const [newSkillProf, setNewSkillProf] = useState<ProficiencyLevel>('Beginner');

  // Edit Profile form state
  const [draftProfile, setDraftProfile] = useState<PassportProfile>(profile);

  const selectedSkill = useMemo(
    () => skills.find((s) => s.id === selectedSkillId) ?? null,
    [skills, selectedSkillId]
  );

  const evidenceCountForSkill = (skillName: string) =>
    evidence.filter((e) =>
      e.relatedSkills.some((rs) => rs.toLowerCase() === skillName.toLowerCase())
    ).length;

  const filteredSkills = useMemo(() => {
    const profRank: Record<ProficiencyLevel, number> = { Advanced: 3, Intermediate: 2, Beginner: 1 };
    return skills
      .filter((s) => {
        const q = skillQuery.trim().toLowerCase();
        const matchesQ = !q || s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
        const matchesCat = categoryFilter === 'All' || s.category === categoryFilter;
        const matchesSt = statusFilter === 'All' || s.status === statusFilter;
        return matchesQ && matchesCat && matchesSt;
      })
      .sort((a, b) =>
        sortBy === 'proficiency' ? profRank[b.proficiency] - profRank[a.proficiency] : 0
      );
  }, [skills, skillQuery, categoryFilter, statusFilter, sortBy]);

  const filteredEvidence = useMemo(() => {
    return evidence.filter((e) => {
      const typeOk = evTypeFilter === 'All' || e.type === evTypeFilter;
      const statusOk = evStatusFilter === 'All' || e.status === evStatusFilter;
      return typeOk && statusOk;
    });
  }, [evidence, evTypeFilter, evStatusFilter]);

  const assessmentsCount = useMemo(
    () => evidence.filter((e) => e.type === 'Assessment Result').length,
    [evidence]
  );

  const projectsCount = useMemo(
    () => evidence.filter((e) => e.type === 'Project' || e.type === 'GitHub Repository').length,
    [evidence]
  );

  const completionSteps = [
    { label: 'Basic Profile', done: Boolean(profile.name && profile.college && profile.bio) },
    { label: 'Skills Added', done: skills.length >= 3 },
    { label: 'Evidence Uploaded', done: evidence.length >= 2 },
    { label: 'Assessments Completed', done: assessmentsCount >= 1 },
    { label: 'Projects Added', done: projectsCount >= 1 },
  ];
  const completionPercent = Math.round(
    (completionSteps.filter((s) => s.done).length / completionSteps.length) * 100
  );

  const handleSaveEvidence = (item: Omit<PassportEvidence, 'id' | 'dateAdded'>) => {
    const newEv: PassportEvidence = {
      ...item,
      id: `pe-${Date.now()}`,
      dateAdded: 'Just now',
    };
    setEvidence((prev) => [newEv, ...prev]);

    // Update linked skill status (never auto-assign Independently verified)
    setSkills((prev) =>
      prev.map((sk) => {
        if (!item.relatedSkills.some((rs) => rs.toLowerCase() === sk.name.toLowerCase())) {
          return sk;
        }
        const nextStatus: PassportVerificationStatus =
          sk.status === 'Independently verified'
            ? 'Independently verified'
            : item.type === 'Assessment Result'
            ? 'Assessment completed'
            : sk.status === 'Assessment completed'
            ? 'Assessment completed'
            : 'Evidence attached';

        return {
          ...sk,
          status: nextStatus,
          lastUpdated: 'Just now',
          assessmentResult: item.score ? `${item.score} (${item.name})` : sk.assessmentResult,
          history: [
            ...sk.history,
            {
              id: `h-${Date.now()}`,
              label: `${item.type} attached: ${item.name}`,
              date: 'Just now',
            },
          ],
        };
      })
    );

    toast.success(`Saved "${newEv.name}" to your Evidence Library.`);
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSkillName.trim();
    if (!clean) return;
    if (skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) {
      toast.error(`"${clean}" is already in your Skill Passport.`);
      return;
    }
    const created: PassportSkill = {
      id: `ps-${Date.now()}`,
      name: clean,
      category: newSkillCat,
      proficiency: newSkillProf,
      status: 'Self-reported',
      dateAdded: 'Just now',
      lastUpdated: 'Just now',
      history: [{ id: `h-${Date.now()}`, label: 'Skill added as Self-reported', date: 'Just now' }],
    };
    setSkills((prev) => [created, ...prev]);
    setNewSkillName('');
    setAddSkillOpen(false);
    toast.success(`Added "${clean}" as Self-reported.`);
  };

  const handleUpdateProficiency = (skillId: string, level: ProficiencyLevel) => {
    setSkills((prev) =>
      prev.map((s) =>
        s.id === skillId
          ? {
              ...s,
              proficiency: level,
              lastUpdated: 'Just now',
              history: [
                ...s.history,
                { id: `h-${Date.now()}`, label: `Proficiency updated to ${level}`, date: 'Just now' },
              ],
            }
          : s
      )
    );
    toast.success(`Proficiency updated to ${level}.`);
  };

  const handleAcceptSuggestion = (sug: AISkillSuggestion) => {
    const finalName =
      editingSuggestionId === sug.id && editedSuggestionName.trim()
        ? editedSuggestionName.trim()
        : sug.skillName;

    if (!skills.some((s) => s.name.toLowerCase() === finalName.toLowerCase())) {
      setSkills((prev) => [
        {
          id: `ps-${Date.now()}`,
          name: finalName,
          category: sug.category,
          proficiency: 'Beginner',
          status: 'Evidence attached',
          dateAdded: 'Just now',
          lastUpdated: 'Just now',
          history: [
            {
              id: `h-${Date.now()}`,
              label: `Added from AI Skill Discovery (${sug.sourceDocument})`,
              date: 'Just now',
            },
          ],
        },
        ...prev,
      ]);
    }

    setSuggestions((prev) => prev.filter((item) => item.id !== sug.id));
    setEditingSuggestionId(null);
    toast.success(`Added "${finalName}" to your Skill Passport.`);
  };

  const handleRejectSuggestion = (id: string) => {
    setSuggestions((prev) => prev.filter((item) => item.id !== id));
    toast.info('Suggestion dismissed.');
  };

  const handleSimulateAIScan = (file?: File) => {
    const docName = file?.name || 'Uploaded Evidence';
    setScanningAI(true);
    setTimeout(() => {
      setScanningAI(false);
      setSuggestions(
        MOCK_AI_SUGGESTIONS.map((s) => ({
          ...s,
          id: `ai-${Date.now()}-${s.id}`,
          sourceDocument: docName,
        }))
      );
      toast.success(`Demo scan complete for "${docName}": 3 skill suggestions ready.`);
    }, 1100);
  };

  const handleConfirmDelete = () => {
    if (!confirmDelete) return;
    if (confirmDelete.kind === 'skill') {
      setSkills((prev) => prev.filter((s) => s.id !== confirmDelete.id));
      if (selectedSkillId === confirmDelete.id) setSelectedSkillId(null);
      toast.success(`Removed skill "${confirmDelete.label}".`);
    } else {
      setEvidence((prev) => prev.filter((e) => e.id !== confirmDelete.id));
      toast.success(`Deleted evidence "${confirmDelete.label}".`);
    }
    setConfirmDelete(null);
  };

  const initials = profile.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-10">
      {/* 1. Page Heading */}
      <section className="flex flex-col justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            My Skill Passport
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Show what you know, prove what you can do, and showcase your growth.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setPreviewPassportOpen(true)}
            className="btn-secondary-clean px-4 py-2.5 text-xs"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview My Passport
          </button>
          <button
            type="button"
            onClick={() => {
              setEvidenceDefaultSkill(undefined);
              setAddEvidenceOpen(true);
            }}
            className="btn-midnight-cerulean px-5 py-2.5 text-xs group"
          >
            <Plus className="h-4 w-4 text-[#FF4D8D] group-hover:text-white transition-colors" />
            <span>Add Evidence</span>
          </button>
        </div>
      </section>

      {/* 2. Student Profile Overview + 3 Minimal Stats */}
      <section className="space-y-6 pb-8 border-b border-slate-200 dark:border-white/10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#007BA7] to-[#FF4D8D] text-xl font-bold text-white shadow-md">
              {initials}
            </div>
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-xl font-bold">{profile.name}</h3>
                <span className="rounded-full bg-[#007BA7]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#007BA7] dark:text-[#38BDF8]">
                  Class of {profile.graduationYear}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-[#007BA7]" />
                {profile.degreeBranch} · {profile.academicYear} · {profile.college}
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {profile.bio}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {profile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] text-slate-600 dark:border-white/15 dark:text-slate-300"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftProfile(profile);
              setEditProfileOpen(true);
            }}
            className="btn-secondary-clean px-4 py-2 text-xs self-start"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Profile
          </button>
        </div>

        {/* 3 Minimal Statistics with Subtle Separators */}
        <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-white/10 pt-4 border-t border-slate-200/70 dark:border-white/5 max-w-2xl">
          <div className="pr-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Skills</p>
            <p className="mt-1 font-display text-2xl font-extrabold">{skills.length}</p>
          </div>
          <div className="px-4 sm:px-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">Evidence Added</p>
            <p className="mt-1 font-display text-2xl font-extrabold">{evidence.length}</p>
          </div>
          <div className="pl-4 sm:pl-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">Assessments Completed</p>
            <p className="mt-1 font-display text-2xl font-extrabold">{assessmentsCount}</p>
          </div>
        </div>
      </section>

      {/* 9. Compact Profile Completion & Passport Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111111] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold">Passport Completion</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Don&apos;t just list your skills. Show the evidence behind them.
            </p>
          </div>
          <span className="font-mono text-sm font-bold text-[#007BA7] dark:text-[#00A8E8]">
            {completionPercent}% Complete
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#007BA7] transition-all duration-500"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          {completionSteps.map((step) => (
            <span
              key={step.label}
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                step.done
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              {step.label}
            </span>
          ))}
        </div>
      </section>

      {/* 3 & 4. My Skills Section */}
      <section className="space-y-5 pb-8 border-b border-slate-200 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">My Skills</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any skill to inspect its supporting evidence, history timeline, or update details.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddSkillOpen(true)}
            className="btn-secondary-clean px-4 py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Skill
          </button>
        </div>

        {/* Search, Filters & Sort */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder="Search skills..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs dark:border-white/15 dark:bg-white/5"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | PassportSkillCategory)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-white/15 dark:bg-[#111111]"
              aria-label="Filter by category"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  Category: {c}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | PassportVerificationStatus)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-white/15 dark:bg-[#111111]"
              aria-label="Filter by verification status"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'proficiency')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-white/15 dark:bg-[#111111]"
              aria-label="Sort skills"
            >
              <option value="recent">Sort: Recently Updated</option>
              <option value="proficiency">Sort: Proficiency</option>
            </select>
          </div>
        </div>

        {/* Compact Skill Rows */}
        {filteredSkills.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-white/15">
            No skills match your current search or filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500">
                  <th className="pb-3 font-semibold">Skill</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Proficiency</th>
                  <th className="pb-3 font-semibold">Evidence</th>
                  <th className="pb-3 font-semibold">Verification Status</th>
                  <th className="pb-3 font-semibold text-right">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {filteredSkills.map((skill) => (
                  <tr
                    key={skill.id}
                    onClick={() => setSelectedSkillId(skill.id)}
                    className="cursor-pointer hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-3.5 pr-4 font-semibold text-[#0A0A0A] dark:text-white">
                      {skill.name}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-500">{skill.category}</td>
                    <td className="py-3.5 pr-4">
                      <span className="font-medium">{skill.proficiency}</span>
                    </td>
                    <td className="py-3.5 pr-4 font-mono">{evidenceCountForSkill(skill.name)}</td>
                    <td className="py-3.5 pr-4">
                      <SkillStatusBadge status={skill.status} />
                    </td>
                    <td className="py-3.5 text-right text-slate-500 whitespace-nowrap">
                      {skill.lastUpdated}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 6. AI Skill Discovery (Frontend Mock Demonstration) */}
      <section className="space-y-4 pb-8 border-b border-slate-200 dark:border-white/10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <ScanSearch className="h-4 w-4 text-[#FF4D8D]" />
              <h3 className="font-display text-lg font-bold">AI Skill Discovery</h3>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-white/10 dark:text-slate-400">
                Demo Extraction
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Upload your certificates, projects, or coursework to discover skills you can add to your passport.
            </p>
          </div>

          <label
            className={`btn-secondary-clean px-4 py-2 text-xs shrink-0 cursor-pointer ${
              scanningAI ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            {scanningAI ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#007BA7]" />
            ) : (
              <Upload className="h-3.5 w-3.5 text-[#007BA7]" />
            )}
            <span>{scanningAI ? 'Scanning Evidence...' : 'Upload Evidence to Scan'}</span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.md,.txt"
              disabled={scanningAI}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleSimulateAIScan(file);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>
        </div>

        {suggestions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All suggested skills reviewed. Click &ldquo;Upload Evidence to Scan&rdquo; to run a demo extraction.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {suggestions.map((sug) => (
              <div
                key={sug.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {editingSuggestionId === sug.id ? (
                      <input
                        type="text"
                        value={editedSuggestionName}
                        onChange={(e) => setEditedSuggestionName(e.target.value)}
                        className="rounded-lg border border-[#007BA7] bg-white px-2.5 py-1 text-xs font-semibold dark:bg-[#111111]"
                      />
                    ) : (
                      <span className="font-display text-sm font-bold">{sug.skillName}</span>
                    )}
                    <span className="rounded-full bg-[#007BA7]/10 px-2 py-0.5 text-[10px] font-semibold text-[#007BA7] dark:text-[#38BDF8]">
                      {sug.confidence}% confidence
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Source: {sug.sourceDocument}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{sug.explanation}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSuggestionId(sug.id);
                      setEditedSuggestionName(sug.skillName);
                    }}
                    className="btn-secondary-clean px-3 py-1.5 text-[11px]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRejectSuggestion(sug.id)}
                    className="btn-secondary-clean px-3 py-1.5 text-[11px] text-[#FF4D8D]"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAcceptSuggestion(sug)}
                    className="btn-midnight-cerulean px-3.5 py-1.5 text-[11px]"
                  >
                    Accept
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 7. My Evidence Library */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">My Evidence</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All certificates, projects, repositories, and assessments attached to your profile.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={evTypeFilter}
              onChange={(e) => setEvTypeFilter(e.target.value as 'All' | EvidenceType)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">Type: All</option>
              <option value="Certificate">Certificate</option>
              <option value="Project">Project</option>
              <option value="GitHub Repository">GitHub Repository</option>
              <option value="Coursework">Coursework</option>
              <option value="Assessment Result">Assessment Result</option>
              <option value="Other">Other</option>
            </select>

            <select
              value={evStatusFilter}
              onChange={(e) =>
                setEvStatusFilter(e.target.value as 'All' | PassportVerificationStatus)
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-white/15 dark:bg-[#111111]"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500">
                <th className="pb-3 font-semibold">Evidence Name</th>
                <th className="pb-3 font-semibold">Type</th>
                <th className="pb-3 font-semibold">Related Skills</th>
                <th className="pb-3 font-semibold">Source / Issuer</th>
                <th className="pb-3 font-semibold">Date Added</th>
                <th className="pb-3 font-semibold">Verification Status</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filteredEvidence.map((item) => (
                <tr key={item.id}>
                  <td className="py-3.5 pr-4 font-semibold">{item.name}</td>
                  <td className="py-3.5 pr-4 text-slate-500 whitespace-nowrap">{item.type}</td>
                  <td className="py-3.5 pr-4">{item.relatedSkills.join(', ')}</td>
                  <td className="py-3.5 pr-4 text-slate-500">{item.sourceOrIssuer}</td>
                  <td className="py-3.5 pr-4 text-slate-500 whitespace-nowrap">{item.dateAdded}</td>
                  <td className="py-3.5 pr-4">
                    <SkillStatusBadge status={item.status} />
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap space-x-3">
                    <button
                      type="button"
                      onClick={() => setViewingEvidence(item)}
                      className="font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({ kind: 'evidence', id: item.id, label: item.name })
                      }
                      className="font-semibold text-[#FF4D8D] hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 8. Skill Detail Side Panel */}
      {selectedSkill && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm">
          <motion.div
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-md bg-white dark:bg-[#0A0A0A] border-l border-slate-200 dark:border-white/10 h-full overflow-y-auto p-6 space-y-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#007BA7]">
                  {selectedSkill.category}
                </span>
                <h3 className="font-display text-xl font-bold mt-0.5">{selectedSkill.name}</h3>
                <div className="mt-2">
                  <SkillStatusBadge status={selectedSkill.status} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSkillId(null)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500">Date Added</span>
                <p className="font-semibold mt-0.5">{selectedSkill.dateAdded}</p>
              </div>
              <div>
                <span className="text-slate-500">Last Updated</span>
                <p className="font-semibold mt-0.5">{selectedSkill.lastUpdated}</p>
              </div>
            </div>

            {/* Update Proficiency */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold">Proficiency Level</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Beginner', 'Intermediate', 'Advanced'] as ProficiencyLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleUpdateProficiency(selectedSkill.id, lvl)}
                    className={`rounded-xl py-2 text-xs font-semibold border transition-colors ${
                      selectedSkill.proficiency === lvl
                        ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                        : 'border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {selectedSkill.assessmentResult && (
              <div className="rounded-xl border border-[#007BA7]/30 bg-[#007BA7]/10 p-3 text-xs">
                <strong>Assessment Result:</strong> {selectedSkill.assessmentResult}
              </div>
            )}

            {/* Supporting Evidence */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Supporting Evidence
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setEvidenceDefaultSkill(selectedSkill.name);
                    setAddEvidenceOpen(true);
                  }}
                  className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                >
                  + Add More Evidence
                </button>
              </div>
              {evidence.filter((e) =>
                e.relatedSkills.some((rs) => rs.toLowerCase() === selectedSkill.name.toLowerCase())
              ).length === 0 ? (
                <p className="text-xs text-slate-500">No evidence attached yet.</p>
              ) : (
                <div className="space-y-2">
                  {evidence
                    .filter((e) =>
                      e.relatedSkills.some(
                        (rs) => rs.toLowerCase() === selectedSkill.name.toLowerCase()
                      )
                    )
                    .map((ev) => (
                      <div
                        key={ev.id}
                        onClick={() => setViewingEvidence(ev)}
                        className="cursor-pointer rounded-xl border border-slate-200 p-3 text-xs hover:border-[#007BA7] dark:border-white/10"
                      >
                        <p className="font-semibold">{ev.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {ev.type} · {ev.sourceOrIssuer}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* History Timeline */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Skill History
              </h4>
              <div className="space-y-2.5 border-l-2 border-[#007BA7]/40 pl-3.5">
                {selectedSkill.history.map((h) => (
                  <div key={h.id} className="text-xs">
                    <p className="font-medium">{h.label}</p>
                    <p className="text-[11px] text-slate-400">{h.date}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex justify-between">
              <button
                type="button"
                onClick={() =>
                  setConfirmDelete({
                    kind: 'skill',
                    id: selectedSkill.id,
                    label: selectedSkill.name,
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF4D8D] hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove Skill
              </button>
              <button
                type="button"
                onClick={() => setSelectedSkillId(null)}
                className="btn-midnight-cerulean px-5 py-1.5 text-xs"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Evidence Detail Preview Modal */}
      {viewingEvidence && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#007BA7]">
                  {viewingEvidence.type}
                </span>
                <h3 className="font-display text-lg font-bold">{viewingEvidence.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingEvidence(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <SkillStatusBadge status={viewingEvidence.status} />

            {viewingEvidence.description && (
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {viewingEvidence.description}
              </p>
            )}

            {viewingEvidence.type === 'Certificate' && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center dark:border-white/15 dark:bg-white/[0.02]">
                <FileText className="mx-auto h-7 w-7 text-[#007BA7]" />
                <p className="mt-2 text-xs font-semibold">
                  {viewingEvidence.fileName || `${viewingEvidence.name}.pdf`}
                </p>
                <p className="text-[11px] text-slate-500">
                  Document Preview Placeholder · Issued by {viewingEvidence.sourceOrIssuer}
                </p>
              </div>
            )}

            {viewingEvidence.technologies && (
              <div className="flex flex-wrap gap-1.5">
                {viewingEvidence.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium dark:bg-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {viewingEvidence.score && (
              <div className="rounded-xl bg-[#007BA7]/10 p-3 text-xs font-semibold text-[#007BA7] dark:text-[#38BDF8]">
                Recorded Assessment Score: {viewingEvidence.score}
              </div>
            )}

            {viewingEvidence.url && (
              <a
                href={viewingEvidence.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
              >
                Open Repository / Link <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewingEvidence(null)}
                className="btn-midnight-cerulean px-5 py-2 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview My Passport Shareable Modal */}
      {previewPassportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-[#007BA7]" />
                <div>
                  <h3 className="font-display text-lg font-bold">
                    {profile.name} — Skill Passport
                  </h3>
                  <p className="text-xs text-slate-500">
                    {profile.degreeBranch} · {profile.college}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPassportOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {profile.bio}
            </p>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Verified &amp; Proven Skills ({skills.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-white/10"
                  >
                    <div>
                      <p className="font-semibold">{sk.name}</p>
                      <p className="text-[10px] text-slate-500">{sk.proficiency}</p>
                    </div>
                    <SkillStatusBadge status={sk.status} />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  toast.success('Demo Skill Passport link copied to clipboard!');
                }}
                className="btn-secondary-clean px-4 py-2 text-xs"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Profile Link
              </button>
              <button
                type="button"
                onClick={() => setPreviewPassportOpen(false)}
                className="btn-midnight-cerulean px-5 py-2 text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Skill Modal */}
      {addSkillOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold">Add Skill (Self-reported)</h3>
              <button
                type="button"
                onClick={() => setAddSkillOpen(false)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddSkill} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Skill Name *</label>
                <input
                  type="text"
                  required
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="e.g., Docker or TypeScript"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={newSkillCat}
                  onChange={(e) => setNewSkillCat(e.target.value as PassportSkillCategory)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#111111]"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Proficiency</label>
                <select
                  value={newSkillProf}
                  onChange={(e) => setNewSkillProf(e.target.value as ProficiencyLevel)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#111111]"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddSkillOpen(false)}
                  className="btn-secondary-clean px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-midnight-cerulean px-5 py-2 text-xs">
                  Add Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold">Edit Student Profile</h3>
              <button
                type="button"
                onClick={() => setEditProfileOpen(false)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setProfile(draftProfile);
                setEditProfileOpen(false);
                toast.success('Student profile updated!');
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={draftProfile.name}
                    onChange={(e) => setDraftProfile({ ...draftProfile, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">College / University</label>
                  <input
                    type="text"
                    value={draftProfile.college}
                    onChange={(e) => setDraftProfile({ ...draftProfile, college: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Degree &amp; Branch</label>
                  <input
                    type="text"
                    value={draftProfile.degreeBranch}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, degreeBranch: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Graduation Year</label>
                  <input
                    type="text"
                    value={draftProfile.graduationYear}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, graduationYear: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Introduction</label>
                <textarea
                  rows={2}
                  value={draftProfile.bio}
                  onChange={(e) => setDraftProfile({ ...draftProfile, bio: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="btn-secondary-clean px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-midnight-cerulean px-5 py-2 text-xs">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <h3 className="font-display text-base font-bold">
              Confirm {confirmDelete.kind === 'skill' ? 'Skill Removal' : 'Evidence Deletion'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Are you sure you want to remove <strong>{confirmDelete.label}</strong>? This action
              cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="btn-secondary-clean px-4 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-full bg-[#FF4D8D] px-4 py-1.5 text-xs font-semibold text-white hover:brightness-110"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Evidence Modal */}
      <AddEvidenceModal
        open={addEvidenceOpen}
        availableSkills={skills.map((s) => s.name)}
        defaultSkill={evidenceDefaultSkill}
        onClose={() => setAddEvidenceOpen(false)}
        onSave={handleSaveEvidence}
      />
    </div>
  );
};
