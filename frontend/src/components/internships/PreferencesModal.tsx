import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  ALL_INTERESTS,
  ALL_ROLES,
  StudentInternshipPreferences,
  WorkMode,
} from '../../data/internshipMatchingMock';

interface PreferencesModalProps {
  open: boolean;
  initial: StudentInternshipPreferences;
  onClose: () => void;
  onSave: (next: StudentInternshipPreferences) => void;
}

const WORK_MODES: WorkMode[] = ['Remote', 'Hybrid', 'On-site'];

export const PreferencesModal: React.FC<PreferencesModalProps> = ({
  open,
  initial,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<StudentInternshipPreferences>(initial);

  if (!open) return null;

  const toggleArrayItem = <T extends string>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Internship Preferences"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A]">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h3 className="font-display text-lg font-bold">Your Internship Preferences</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize your interests, target roles, location, and eligibility details
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences modal"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Interests */}
          <div>
            <label className="block text-xs font-semibold mb-2">Interests (Multi-select)</label>
            <div className="flex flex-wrap gap-2">
              {ALL_INTERESTS.map((item) => {
                const active = draft.interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, interests: toggleArrayItem(draft.interests, item) })
                    }
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                      active
                        ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/15 dark:text-slate-300'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred Roles */}
          <div>
            <label className="block text-xs font-semibold mb-2">Preferred Roles</label>
            <div className="flex flex-wrap gap-2">
              {ALL_ROLES.map((role) => {
                const active = draft.preferredRoles.includes(role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        preferredRoles: toggleArrayItem(draft.preferredRoles, role),
                      })
                    }
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                      active
                        ? 'border-[#FF4D8D] bg-[#FF4D8D]/15 text-[#FF4D8D]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/15 dark:text-slate-300'
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location & Work Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Preferred City</label>
              <input
                type="text"
                value={draft.preferredCity}
                onChange={(e) => setDraft({ ...draft, preferredCity: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Preferred State</label>
              <input
                type="text"
                value={draft.preferredState}
                onChange={(e) => setDraft({ ...draft, preferredState: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Work Preference</label>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {WORK_MODES.map((wm) => {
                  const active = draft.workModes.includes(wm);
                  return (
                    <button
                      key={wm}
                      type="button"
                      onClick={() =>
                        setDraft({ ...draft, workModes: toggleArrayItem(draft.workModes, wm) })
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
                        active
                          ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                          : 'border-slate-200 text-slate-500 dark:border-white/15'
                      }`}
                    >
                      {wm}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Eligibility Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
            <div>
              <label className="block text-xs font-semibold mb-1">Degree</label>
              <input
                type="text"
                value={draft.degree}
                onChange={(e) => setDraft({ ...draft, degree: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Branch</label>
              <input
                type="text"
                value={draft.branch}
                onChange={(e) => setDraft({ ...draft, branch: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Academic Year</label>
              <input
                type="text"
                value={draft.academicYear}
                onChange={(e) => setDraft({ ...draft, academicYear: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Graduation Year</label>
              <input
                type="text"
                value={draft.graduationYear}
                onChange={(e) => setDraft({ ...draft, graduationYear: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">CGPA</label>
              <input
                type="text"
                value={draft.cgpa}
                onChange={(e) => setDraft({ ...draft, cgpa: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Experience</label>
              <input
                type="text"
                value={draft.experience}
                onChange={(e) => setDraft({ ...draft, experience: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Available Start</label>
              <input
                type="text"
                value={draft.availableStart}
                onChange={(e) => setDraft({ ...draft, availableStart: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Duration Preference</label>
              <input
                type="text"
                value={draft.durationPreference}
                onChange={(e) => setDraft({ ...draft, durationPreference: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/10">
            <button type="button" onClick={onClose} className="btn-secondary-clean px-5 py-2 text-xs">
              Cancel
            </button>
            <button type="submit" className="btn-midnight-cerulean px-6 py-2 text-xs">
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
