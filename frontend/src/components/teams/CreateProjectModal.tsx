import React, { useState } from 'react';
import { toast } from 'sonner';
import { Check, Plus, Trash2, X } from 'lucide-react';
import {
  CollaborationMode,
  PREDEFINED_ROLES,
  ProjectRoleRequirement,
  ProjectType,
  RoleOption,
  TeamProject,
} from '../../data/teamBuilderMock';

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (project: TeamProject) => void;
}

const PROJECT_TYPES: ProjectType[] = [
  'Hackathon',
  'College Project',
  'Research',
  'Startup Idea',
  'Personal Project',
];

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  open,
  onClose,
  onSave,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1
  const [name, setName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [category, setCategory] = useState('EdTech & AI');
  const [type, setType] = useState<ProjectType>('Hackathon');
  const [problemStatement, setProblemStatement] = useState('');
  const [duration, setDuration] = useState('6 Weeks');
  const [startDate, setStartDate] = useState('Dec 20, 2026');
  const [deadline, setDeadline] = useState('Jan 30, 2027');

  // Step 2
  const [roles, setRoles] = useState<ProjectRoleRequirement[]>([
    {
      id: `r-${Date.now()}`,
      role: 'Backend Developer',
      requiredCount: 1,
      filledCount: 0,
      skills: ['Python', 'FastAPI'],
      proficiency: 'Intermediate',
      responsibilities: 'Build APIs and database schema',
      mandatory: true,
    },
  ]);
  const [roleSkillDraft, setRoleSkillDraft] = useState('Python, FastAPI');

  // Step 3
  const [weeklyCommitment, setWeeklyCommitment] = useState('10 hours/week');
  const [workingDays, setWorkingDays] = useState('Mon, Wed, Sat');
  const [meetingTimes, setMeetingTimes] = useState('7:00 PM – 8:00 PM');
  const [collaborationMode, setCollaborationMode] = useState<CollaborationMode>('Hybrid');
  const [location, setLocation] = useState('Bengaluru');

  if (!open) return null;

  const addAnotherRole = () => {
    setRoles((prev) => [
      ...prev,
      {
        id: `r-${Date.now()}-${prev.length}`,
        role: 'AI/ML Engineer',
        requiredCount: 1,
        filledCount: 0,
        skills: ['Python', 'Machine Learning'],
        proficiency: 'Intermediate',
        responsibilities: 'Model training & evaluation',
        mandatory: false,
      },
    ]);
  };

  const removeRole = (id: string) => {
    if (roles.length <= 1) return;
    setRoles((prev) => prev.filter((r) => r.id !== id));
  };

  const handleFinish = (status: 'Active' | 'Draft') => {
    if (!name.trim()) {
      toast.error('Please enter a project name.');
      setStep(1);
      return;
    }

    const newProject: TeamProject = {
      id: `tp-${Date.now()}`,
      name: name.trim(),
      shortDescription: shortDescription.trim() || 'Student collaborative project.',
      category,
      type,
      problemStatement: problemStatement.trim() || 'Solving a real campus workflow challenge.',
      duration,
      startDate,
      deadline,
      status,
      collaborationMode,
      location: collaborationMode === 'Remote' ? 'Remote' : location,
      weeklyCommitment,
      requiredRoles: roles,
      members: [
        {
          id: `m-${Date.now()}`,
          name: 'You (Project Lead)',
          initials: 'YO',
          role: 'Project Creator',
          skills: ['React', 'TypeScript'],
          contribution: `Coordinating ${workingDays} (${meetingTimes})`,
          joinedDate: 'Today',
        },
      ],
    };

    onSave(newProject);
    toast.success(
      status === 'Active'
        ? `Published "${newProject.name}"! You can now discover teammates for open roles.`
        : `Saved "${newProject.name}" as Draft.`
    );
    setStep(1);
    setName('');
    setShortDescription('');
    setProblemStatement('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Create Project"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h3 className="font-display text-lg font-bold">Create New Project</h3>
            <p className="text-xs text-slate-500">Step {step} of 4</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-4 gap-2 my-4">
          {['1. Info', '2. Roles', '3. Availability', '4. Review'].map((label, idx) => {
            const sNum = (idx + 1) as 1 | 2 | 3 | 4;
            const active = step === sNum;
            const done = step > sNum;
            return (
              <div
                key={label}
                className={`rounded-xl px-3 py-2 text-center text-xs font-semibold border ${
                  active
                    ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                    : done
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'border-slate-200 text-slate-400 dark:border-white/10'
                }`}
              >
                {done ? <Check className="inline h-3.5 w-3.5 mr-1" /> : null}
                {label}
              </div>
            );
          })}
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Project Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., CampusPulse AI"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Project Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as ProjectType)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#111111]"
                >
                  {PROJECT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Short Description</label>
              <input
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="One-sentence summary of your project"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Problem Statement</label>
              <textarea
                rows={2}
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                placeholder="What problem are you solving?"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Duration</label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Start Date</label>
                <input
                  type="text"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Deadline</label>
                <input
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4">
            {roles.map((r, idx) => (
              <div
                key={r.id}
                className="rounded-2xl border border-slate-200 p-4 space-y-3 dark:border-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#007BA7]">Role #{idx + 1}</span>
                  {roles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRole(r.id)}
                      className="text-xs text-[#FF4D8D] hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Role</label>
                    <select
                      value={r.role}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((item) =>
                            item.id === r.id ? { ...item, role: e.target.value as RoleOption } : item
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-white/15 dark:bg-[#111111]"
                    >
                      {PREDEFINED_ROLES.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Teammates Needed</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={r.requiredCount}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((item) =>
                            item.id === r.id
                              ? { ...item, requiredCount: Number(e.target.value) || 1 }
                              : item
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-white/15 dark:bg-white/5"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Proficiency</label>
                    <select
                      value={r.proficiency}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((item) =>
                            item.id === r.id
                              ? {
                                  ...item,
                                  proficiency: e.target.value as ProjectRoleRequirement['proficiency'],
                                }
                              : item
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-white/15 dark:bg-[#111111]"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      Required Skills (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={idx === 0 ? roleSkillDraft : r.skills.join(', ')}
                      onChange={(e) => {
                        if (idx === 0) setRoleSkillDraft(e.target.value);
                        const list = e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean);
                        setRoles((prev) =>
                          prev.map((item) => (item.id === r.id ? { ...item, skills: list } : item))
                        );
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-white/15 dark:bg-white/5"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Responsibilities</label>
                    <input
                      type="text"
                      value={r.responsibilities}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((item) =>
                            item.id === r.id ? { ...item, responsibilities: e.target.value } : item
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs dark:border-white/15 dark:bg-white/5"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addAnotherRole}
              className="btn-secondary-clean px-4 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Another Role
            </button>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Weekly Time Commitment</label>
              <input
                type="text"
                value={weeklyCommitment}
                onChange={(e) => setWeeklyCommitment(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Preferred Working Days</label>
              <input
                type="text"
                value={workingDays}
                onChange={(e) => setWorkingDays(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Preferred Meeting Times</label>
              <input
                type="text"
                value={meetingTimes}
                onChange={(e) => setMeetingTimes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Collaboration Mode</label>
              <select
                value={collaborationMode}
                onChange={(e) => setCollaborationMode(e.target.value as CollaborationMode)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#111111]"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            {collaborationMode !== 'Remote' && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Preferred Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                />
              </div>
            )}
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-4 text-xs">
            <div className="rounded-2xl border border-slate-200 p-4 dark:border-white/10 space-y-1.5">
              <p className="font-display text-base font-bold">{name || 'Untitled Project'}</p>
              <p className="text-slate-500">
                {type} · {category} · {collaborationMode} ({location}) · {weeklyCommitment}
              </p>
              <p className="text-slate-600 dark:text-slate-300">{shortDescription}</p>
            </div>

            <div className="space-y-2">
              <p className="font-semibold uppercase tracking-wider text-slate-500">
                Required Roles ({roles.length})
              </p>
              {roles.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2 dark:border-white/10"
                >
                  <span className="font-semibold">
                    {r.role} × {r.requiredCount}
                  </span>
                  <span className="text-slate-500">{r.skills.join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-white/10">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="btn-secondary-clean px-4 py-2 text-xs"
              >
                Back
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {step === 4 ? (
              <>
                <button
                  type="button"
                  onClick={() => handleFinish('Draft')}
                  className="btn-secondary-clean px-4 py-2 text-xs"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleFinish('Active')}
                  className="btn-midnight-cerulean px-5 py-2 text-xs"
                >
                  Publish Project
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                className="btn-midnight-cerulean px-5 py-2 text-xs"
              >
                Next Step
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
