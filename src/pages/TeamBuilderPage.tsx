import React, { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Bookmark,
  Check,
  Columns,
  Plus,
  Search,
  Send,
  Shield,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  CollaborationMode,
  INITIAL_INVITATIONS,
  INITIAL_RECOMMENDED_STUDENTS,
  INITIAL_TEAM_PROJECTS,
  IncomingInvitation,
  PREDEFINED_ROLES,
  PrivacySettings,
  ProjectType,
  RecommendedStudent,
  RoleOption,
  TeamProject,
} from '../data/teamBuilderMock';
import { CreateProjectModal } from '../components/teams/CreateProjectModal';
import { WhyRecommendedModal } from '../components/teams/WhyRecommendedModal';

export const TeamBuilderPage: React.FC = () => {
  const [projects, setProjects] = useState<TeamProject[]>(INITIAL_TEAM_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(INITIAL_TEAM_PROJECTS[0].id);
  const [students, setStudents] = useState<RecommendedStudent[]>(INITIAL_RECOMMENDED_STUDENTS);
  const [invitations, setInvitations] = useState<IncomingInvitation[]>(INITIAL_INVITATIONS);
  const [privacy, setPrivacy] = useState<PrivacySettings>({
    availableForDiscovery: true,
    showSkills: true,
    showInterests: true,
    showAvailability: true,
  });

  // Modals & UI state
  const [createOpen, setCreateOpen] = useState(false);
  const [existingOpen, setExistingOpen] = useState(false);
  const [exName, setExName] = useState('');
  const [exDesc, setExDesc] = useState('');
  const [exType, setExType] = useState<ProjectType>('College Project');
  const [exRepo, setExRepo] = useState('');
  const [exOpenRole, setExOpenRole] = useState<RoleOption>('Backend Developer');
  const [exMode, setExMode] = useState<CollaborationMode>('Remote');
  const [whyStudent, setWhyStudent] = useState<RecommendedStudent | null>(null);
  const [connectTarget, setConnectTarget] = useState<RecommendedStudent | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [teamUpdateText, setTeamUpdateText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'project' | 'member';
    id: string;
    label: string;
  } | null>(null);

  // Discovery search & filters
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [collegeFilter, setCollegeFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState<'All' | CollaborationMode>('All');

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? projects[0] ?? null,
    [projects, selectedProjectId]
  );

  // Dynamic overview stats
  const activeTeamsCount = useMemo(
    () => projects.filter((p) => p.members.length > 0 && p.status === 'Active').length,
    [projects]
  );
  const openRolesCount = useMemo(
    () =>
      projects.reduce(
        (sum, p) =>
          sum + p.requiredRoles.reduce((rSum, r) => rSum + Math.max(0, r.requiredCount - r.filledCount), 0),
        0
      ),
    [projects]
  );
  const pendingInvitesCount = useMemo(
    () => invitations.filter((i) => i.status === 'Pending').length,
    [invitations]
  );

  const savedStudents = useMemo(() => students.filter((s) => s.saved), [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((st) => {
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.primarySkills.some((sk) => sk.toLowerCase().includes(q)) ||
        st.interests.some((i) => i.toLowerCase().includes(q));
      const matchRole = roleFilter === 'All' || st.preferredRole === roleFilter;
      const matchCollege = collegeFilter === 'All' || st.college === collegeFilter;
      const matchAvail = availabilityFilter === 'All' || st.availability === availabilityFilter;
      const matchMode = modeFilter === 'All' || st.collaborationMode === modeFilter;
      return matchQ && matchRole && matchCollege && matchAvail && matchMode;
    });
  }, [students, query, roleFilter, collegeFilter, availabilityFilter, modeFilter]);

  const handleToggleSaveStudent = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = !s.saved;
        toast.success(
          next ? `Saved ${s.name} to Saved Teammates.` : `Removed ${s.name} from Saved Teammates.`
        );
        return { ...s, saved: next, savedDate: next ? 'Today' : undefined };
      })
    );
  };

  const handleConfirmConnect = () => {
    if (!connectTarget) return;
    setStudents((prev) =>
      prev.map((s) => (s.id === connectTarget.id ? { ...s, connectionStatus: 'Requested' } : s))
    );
    toast.success(
      `Connection request sent to ${connectTarget.name}. Their full profile remains private until they accept.`
    );
    setConnectTarget(null);
  };

  const handleInvitationAction = (id: string, action: 'Accepted' | 'Declined') => {
    setInvitations((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: action } : inv))
    );
    toast.success(
      action === 'Accepted'
        ? 'Invitation accepted! You have joined the project team.'
        : 'Invitation declined. Your profile remains private.'
    );
  };

  const handleAssignMemberRole = (memberId: string, nextRole: string) => {
    if (!selectedProject) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === selectedProject.id
          ? {
              ...p,
              members: p.members.map((m) => (m.id === memberId ? { ...m, role: nextRole } : m)),
            }
          : p
      )
    );
    toast.success(`Updated member role to ${nextRole}.`);
  };

  const handleConfirmDelete = () => {
    if (!confirmDelete) return;
    if (confirmDelete.kind === 'project') {
      setProjects((prev) => prev.filter((p) => p.id !== confirmDelete.id));
      toast.success(`Deleted project "${confirmDelete.label}".`);
    } else if (selectedProject) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === selectedProject.id
            ? { ...p, members: p.members.filter((m) => m.id !== confirmDelete.id) }
            : p
        )
      );
      toast.success(`Removed ${confirmDelete.label} from ${selectedProject.name}.`);
    }
    setConfirmDelete(null);
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? prev : [...prev, id]
    );
  };

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  const totalRequiredForSelected = selectedProject
    ? selectedProject.requiredRoles.reduce((s, r) => s + r.requiredCount, 0)
    : 0;
  const totalFilledForSelected = selectedProject
    ? selectedProject.requiredRoles.reduce((s, r) => s + r.filledCount, 0)
    : 0;
  const teamProgressPct =
    totalRequiredForSelected > 0
      ? Math.round((totalFilledForSelected / totalRequiredForSelected) * 100)
      : 0;

  return (
    <div className="space-y-10">
      {/* 1. Page Heading */}
      <section className="flex flex-col justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Build Your Dream Team
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Find people who complement your skills, share your interests, and help turn your ideas
            into reality.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => scrollTo('discover-teammates')}
            className="btn-secondary-clean px-4 py-2.5 text-xs"
          >
            <Users className="h-3.5 w-3.5" />
            Discover Teammates
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="btn-midnight-cerulean px-5 py-2.5 text-xs group"
          >
            <Plus className="h-4 w-4 text-[#FF4D8D] group-hover:text-white transition-colors" />
            <span>Create Project</span>
          </button>
        </div>
      </section>

      {/* 2. Team Builder Overview (4 Minimal Clickable Stats) */}
      <section aria-label="Team builder overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-white/10 border-b border-slate-200 dark:border-white/10 pb-7">
          {[
            { label: 'My Projects', value: projects.length, sub: 'Created & joined', target: 'my-projects' },
            { label: 'Active Teams', value: activeTeamsCount, sub: 'With confirmed members', target: 'team-management' },
            { label: 'Open Roles', value: openRolesCount, sub: 'Still seeking teammates', target: 'team-management' },
            { label: 'Pending Invitations', value: pendingInvitesCount, sub: 'Awaiting response', target: 'team-invitations' },
          ].map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => scrollTo(stat.target)}
              className="flex flex-col items-start px-4 py-2 sm:px-6 text-left hover:bg-slate-100/60 dark:hover:bg-white/[0.03] transition-colors first:pl-1"
            >
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
              </span>
              <span className="mt-1.5 font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white">
                {stat.value}
              </span>
              <span className="mt-0.5 text-[11px] text-[#007BA7] dark:text-[#00A8E8]">
                {stat.sub}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. My Projects */}
      <section id="my-projects" className="space-y-4 pb-8 border-b border-slate-200 dark:border-white/10 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold">My Projects</h3>
          <button
            type="button"
            onClick={() => setExistingOpen(true)}
            className="btn-secondary-clean px-4 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5 text-[#007BA7]" />
            Add Existing Project
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500">
                <th className="pb-3 font-semibold">Project</th>
                <th className="pb-3 font-semibold">Type &amp; Category</th>
                <th className="pb-3 font-semibold">Members</th>
                <th className="pb-3 font-semibold">Roles (Filled / Open)</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Deadline</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {projects.map((proj) => {
                const filled = proj.requiredRoles.reduce((s, r) => s + r.filledCount, 0);
                const open = proj.requiredRoles.reduce(
                  (s, r) => s + Math.max(0, r.requiredCount - r.filledCount),
                  0
                );
                const isSelected = proj.id === selectedProject?.id;
                return (
                  <tr
                    key={proj.id}
                    className={isSelected ? 'bg-[#007BA7]/5 dark:bg-[#007BA7]/10' : ''}
                  >
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-[#0A0A0A] dark:text-white">{proj.name}</p>
                      <p className="text-[11px] text-slate-500 max-w-xs truncate">
                        {proj.shortDescription}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-slate-500">
                      {proj.type} · {proj.category}
                    </td>
                    <td className="py-3.5 pr-4 font-mono">{proj.members.length}</td>
                    <td className="py-3.5 pr-4 font-mono">
                      {filled} filled / {open} open
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          proj.status === 'Active'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300'
                        }`}
                      >
                        {proj.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap text-slate-500">
                      {proj.deadline}
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap space-x-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProjectId(proj.id);
                          scrollTo('team-management');
                        }}
                        className="font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                      >
                        Manage Team
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollTo('discover-teammates')}
                        className="font-semibold text-slate-600 hover:underline dark:text-slate-300"
                      >
                        Find Teammates
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({ kind: 'project', id: proj.id, label: proj.name })
                        }
                        className="font-semibold text-[#FF4D8D] hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5 & 10. Required Roles, Team Status & My Team */}
      {selectedProject && (
        <section
          id="team-management"
          className="space-y-6 pb-8 border-b border-slate-200 dark:border-white/10 scroll-mt-20"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#007BA7]">
                Active Project Workspace
              </span>
              <h3 className="font-display text-xl font-bold">{selectedProject.name} — Team &amp; Roles</h3>
            </div>
            <button
              type="button"
              onClick={() => scrollTo('discover-teammates')}
              className="btn-midnight-cerulean px-4 py-2 text-xs"
            >
              Find Teammates for Open Roles
            </button>
          </div>

          {/* Team Composition Progress */}
          <div className="space-y-1.5 max-w-md">
            <div className="flex justify-between text-xs">
              <span className="font-medium">Team Composition Progress</span>
              <span className="font-mono font-semibold">
                {totalFilledForSelected} / {totalRequiredForSelected} roles ({teamProgressPct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#007BA7] transition-all"
                style={{ width: `${teamProgressPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Required Roles Table */}
            <div className="lg:col-span-6 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Required Roles
              </h4>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500">
                    <th className="pb-2.5 font-semibold">Role</th>
                    <th className="pb-2.5 font-semibold text-right">Required</th>
                    <th className="pb-2.5 font-semibold text-right">Filled</th>
                    <th className="pb-2.5 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {selectedProject.requiredRoles.map((r) => {
                    const statusLabel =
                      r.filledCount >= r.requiredCount
                        ? 'Filled'
                        : r.filledCount > 0
                        ? 'Partially Filled'
                        : 'Open';
                    return (
                      <tr key={r.id}>
                        <td className="py-3 pr-3">
                          <p className="font-semibold">{r.role}</p>
                          <p className="text-[11px] text-slate-500">{r.skills.join(', ')}</p>
                        </td>
                        <td className="py-3 text-right font-mono">{r.requiredCount}</td>
                        <td className="py-3 text-right font-mono">{r.filledCount}</td>
                        <td className="py-3 text-right">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              statusLabel === 'Filled'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : statusLabel === 'Partially Filled'
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                : 'bg-[#FF4D8D]/15 text-[#FF4D8D]'
                            }`}
                          >
                            {statusLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* My Team (Confirmed Members) */}
            <div className="lg:col-span-6 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                My Team ({selectedProject.members.length})
              </h4>
              {selectedProject.members.length === 0 ? (
                <p className="text-xs text-slate-500">No confirmed members yet.</p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {selectedProject.members.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#007BA7] to-[#FF4D8D] text-xs font-bold text-white">
                          {m.initials}
                        </div>
                        <div>
                          <p className="text-xs font-bold">{m.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {m.contribution} · Joined {m.joinedDate}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={m.role}
                          onChange={(e) => handleAssignMemberRole(m.id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] dark:border-white/15 dark:bg-[#111111]"
                          aria-label="Assign role"
                        >
                          {PREDEFINED_ROLES.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        {!m.name.startsWith('You') && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({ kind: 'member', id: m.id, label: m.name })
                            }
                            className="text-xs text-[#FF4D8D] hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Send Team Update */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!teamUpdateText.trim()) return;
                  toast.success(`Team update posted to ${selectedProject.name}!`);
                  setTeamUpdateText('');
                }}
                className="flex gap-2 pt-2"
              >
                <input
                  type="text"
                  value={teamUpdateText}
                  onChange={(e) => setTeamUpdateText(e.target.value)}
                  placeholder="Send a quick update to your team..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
                />
                <button type="submit" className="btn-secondary-clean px-3.5 py-2 text-xs">
                  <Send className="h-3.5 w-3.5 text-[#007BA7]" />
                  Send
                </button>
              </form>
            </div>
          </div>
        </section>
      )}

      {/* 6, 7, 8. Discover Teammates */}
      <section id="discover-teammates" className="space-y-5 pb-8 border-b border-slate-200 dark:border-white/10 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-lg font-bold">Recommended Teammates</h3>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-white/10">
                Illustrative Mock Profiles
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Great projects need more than great ideas. Find the right people to build them with.
            </p>
          </div>

          {compareIds.length >= 2 && (
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="btn-midnight-cerulean px-4 py-2 text-xs"
            >
              <Columns className="h-3.5 w-3.5 text-[#FF4D8D]" />
              Compare Selected ({compareIds.length})
            </button>
          )}
        </div>

        {/* Search & Filters */}
        <div className="space-y-3">
          <div className="relative w-full max-w-2xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search teammates by name, skill, or interest..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-white/15 dark:bg-white/5"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">Role: All</option>
              {PREDEFINED_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              value={collegeFilter}
              onChange={(e) => setCollegeFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">College: All</option>
              <option value="NIT Trichy">NIT Trichy</option>
              <option value="IIIT Hyderabad">IIIT Hyderabad</option>
              <option value="DTU Delhi">DTU Delhi</option>
              <option value="NIT Surathkal">NIT Surathkal</option>
            </select>

            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">Availability: All</option>
              <option value="8 hours/week">8 hours/week</option>
              <option value="10 hours/week">10 hours/week</option>
              <option value="12 hours/week">12 hours/week</option>
            </select>

            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'All' | CollaborationMode)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">Mode: All</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
        </div>

        {/* Recommended Teammate Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredStudents.map((st) => {
            const isCompared = compareIds.includes(st.id);
            return (
              <article
                key={st.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111111] space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#007BA7] to-[#FF4D8D] text-sm font-bold text-white">
                        {st.initials}
                      </div>
                      <div>
                        <h4 className="font-display text-base font-bold">{st.name}</h4>
                        <p className="text-xs text-slate-500">
                          {st.preferredRole} · {st.college} · {st.yearAndBranch}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="rounded-full bg-[#007BA7]/15 px-3 py-1 text-xs font-bold text-[#007BA7] dark:text-[#38BDF8]">
                        {st.compatibilityScore}% Fit
                      </span>
                      <p className="mt-1 text-[10px] text-slate-400">Illustrative</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {st.primarySkills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <strong>Interests:</strong> {st.interests.join(', ')} ·{' '}
                    <strong>Availability:</strong> {st.availability} ·{' '}
                    <strong>Experience:</strong> {st.experience}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWhyStudent(st)}
                      className="btn-secondary-clean px-3 py-1.5 text-xs"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#FF4D8D]" />
                      Why Recommended?
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSaveStudent(st.id)}
                      className={`btn-secondary-clean px-3 py-1.5 text-xs ${
                        st.saved ? 'border-[#FF4D8D]/50 text-[#FF4D8D]' : ''
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${st.saved ? 'fill-current' : ''}`} />
                    </button>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 cursor-pointer ml-1">
                      <input
                        type="checkbox"
                        checked={isCompared}
                        onChange={() => toggleCompare(st.id)}
                        className="rounded border-slate-300 text-[#007BA7]"
                      />
                      Compare
                    </label>
                  </div>

                  <button
                    type="button"
                    disabled={st.connectionStatus !== 'None'}
                    onClick={() => setConnectTarget(st)}
                    className="btn-midnight-cerulean px-4 py-1.5 text-xs"
                  >
                    <UserPlus className="h-3.5 w-3.5 text-[#FF4D8D]" />
                    <span>
                      {st.connectionStatus === 'None' ? 'Request to Connect' : st.connectionStatus}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 9. Team Invitations & Privacy Settings */}
      <section
        id="team-invitations"
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 pb-8 border-b border-slate-200 dark:border-white/10 scroll-mt-20"
      >
        {/* Team Invitations */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-display text-lg font-bold">
            Team Invitations ({pendingInvitesCount} Pending)
          </h3>
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold">{inv.projectName}</span>
                    <span className="text-xs text-[#007BA7] dark:text-[#00A8E8]">
                      · {inv.requestedRole}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {inv.shortDescription}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    From {inv.teamCreator} · Received {inv.dateReceived}
                  </p>
                </div>

                {inv.status === 'Pending' ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleInvitationAction(inv.id, 'Declined')}
                      className="btn-secondary-clean px-3.5 py-1.5 text-xs text-[#FF4D8D]"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInvitationAction(inv.id, 'Accepted')}
                      className="btn-midnight-cerulean px-4 py-1.5 text-xs"
                    >
                      <Check className="h-3.5 w-3.5 text-[#FF4D8D]" />
                      Accept
                    </button>
                  </div>
                ) : (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold shrink-0 ${
                      inv.status === 'Accepted'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    {inv.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111111] space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#007BA7]" />
              <h3 className="font-display text-base font-bold">Discovery Privacy Settings</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Control what appears in teammate recommendations. Contact details are never shared
              without your explicit opt-in.
            </p>

            <div className="space-y-3">
              {(
                [
                  { key: 'availableForDiscovery', label: 'Available for Team Discovery' },
                  { key: 'showSkills', label: 'Show Skills' },
                  { key: 'showInterests', label: 'Show Interests' },
                  { key: 'showAvailability', label: 'Show Availability' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-3 text-xs font-medium cursor-pointer"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={privacy[item.key]}
                    onChange={() => {
                      setPrivacy((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
                      toast.success(`Updated "${item.label}" preference.`);
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-[#007BA7] focus:ring-[#007BA7]"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 11. Saved Teammates */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-bold">
          Saved Teammates ({savedStudents.length})
        </h3>
        {savedStudents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-white/15">
            No saved teammates yet. Bookmark potential teammates above to review them later.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {savedStudents.map((st) => (
              <div
                key={st.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
              >
                <div>
                  <p className="font-display text-sm font-bold">
                    {st.name} — {st.preferredRole}
                  </p>
                  <p className="text-xs text-slate-500">
                    {st.primarySkills.join(', ')} · Saved {st.savedDate || 'Recently'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setWhyStudent(st)}
                    className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                  >
                    View Recommendation
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleSaveStudent(st.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF4D8D] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modals */}
      <CreateProjectModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSave={(proj) => {
          setProjects((prev) => [proj, ...prev]);
          setSelectedProjectId(proj.id);
        }}
      />

      {/* Add Existing Project Modal */}
      {existingOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Add Existing Project"
        >
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h3 className="font-display text-lg font-bold">Add Existing Project</h3>
                <p className="text-xs text-slate-500">
                  Import an ongoing project to manage roles and find teammates
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExistingOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!exName.trim()) {
                  toast.error('Please enter your existing project name.');
                  return;
                }
                const imported: TeamProject = {
                  id: `tp-${Date.now()}`,
                  name: exName.trim(),
                  shortDescription:
                    exDesc.trim() || 'Imported existing project seeking complementary teammates.',
                  category: 'Existing Project',
                  type: exType,
                  problemStatement: exRepo.trim()
                    ? `Repository: ${exRepo.trim()}`
                    : 'Ongoing student build.',
                  duration: 'Ongoing',
                  startDate: 'Started',
                  deadline: 'Feb 15, 2027',
                  status: 'Active',
                  collaborationMode: exMode,
                  location: exMode === 'Remote' ? 'Remote' : 'Campus / Hybrid',
                  weeklyCommitment: '8 hours/week',
                  requiredRoles: [
                    {
                      id: `r-ex-1-${Date.now()}`,
                      role: 'Project Lead',
                      requiredCount: 1,
                      filledCount: 1,
                      skills: ['React', 'Git'],
                      proficiency: 'Intermediate',
                      responsibilities: 'Existing codebase & coordination',
                      mandatory: true,
                    },
                    {
                      id: `r-ex-2-${Date.now()}`,
                      role: exOpenRole,
                      requiredCount: 1,
                      filledCount: 0,
                      skills: ['Python', 'SQL'],
                      proficiency: 'Intermediate',
                      responsibilities: `Support ${exOpenRole} tasks`,
                      mandatory: true,
                    },
                  ],
                  members: [
                    {
                      id: `m-ex-${Date.now()}`,
                      name: 'You (Project Lead)',
                      initials: 'YO',
                      role: 'Frontend Developer',
                      skills: ['React', 'TypeScript'],
                      contribution: 'Existing Project Owner',
                      joinedDate: 'Today',
                    },
                  ],
                };
                setProjects((prev) => [imported, ...prev]);
                setSelectedProjectId(imported.id);
                setExistingOpen(false);
                setExName('');
                setExDesc('');
                setExRepo('');
                toast.success(`Added existing project "${imported.name}" to My Projects!`);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={exName}
                  onChange={(e) => setExName(e.target.value)}
                  placeholder="e.g., Smart Attendance Tracker"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Short Description</label>
                <input
                  type="text"
                  value={exDesc}
                  onChange={(e) => setExDesc(e.target.value)}
                  placeholder="What does this project do?"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Project Type</label>
                  <select
                    value={exType}
                    onChange={(e) => setExType(e.target.value as ProjectType)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#111111]"
                  >
                    <option value="College Project">College Project</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Research">Research</option>
                    <option value="Startup Idea">Startup Idea</option>
                    <option value="Personal Project">Personal Project</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Open Role Needed</label>
                  <select
                    value={exOpenRole}
                    onChange={(e) => setExOpenRole(e.target.value as RoleOption)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#111111]"
                  >
                    {PREDEFINED_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    GitHub / Project URL (optional)
                  </label>
                  <input
                    type="url"
                    value={exRepo}
                    onChange={(e) => setExRepo(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Collaboration Mode</label>
                  <select
                    value={exMode}
                    onChange={(e) => setExMode(e.target.value as CollaborationMode)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#111111]"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setExistingOpen(false)}
                  className="btn-secondary-clean px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-midnight-cerulean px-5 py-2 text-xs">
                  Add Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <WhyRecommendedModal
        student={whyStudent}
        onClose={() => setWhyStudent(null)}
        onRequestConnect={(st) => {
          setWhyStudent(null);
          setConnectTarget(st);
        }}
      />

      {/* Opt-in Connection Confirmation Modal */}
      {connectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <h3 className="font-display text-base font-bold">
              Send Connection Request to {connectTarget.name}?
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              A connection request will be sent for your{' '}
              <strong>{selectedProject?.name}</strong> project. {connectTarget.name} must
              explicitly accept before their full profile is shared with you.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConnectTarget(null)}
                className="btn-secondary-clean px-4 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmConnect}
                className="btn-midnight-cerulean px-5 py-1.5 text-xs"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compare Teammates Modal */}
      {compareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <h3 className="font-display text-lg font-bold">Compare Potential Teammates</h3>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {students
                .filter((s) => compareIds.includes(s.id))
                .map((st) => (
                  <div
                    key={st.id}
                    className="rounded-2xl border border-slate-200 p-4 space-y-2 text-xs dark:border-white/10"
                  >
                    <p className="font-display text-sm font-bold">{st.name}</p>
                    <p className="text-[#007BA7] font-semibold">{st.preferredRole}</p>
                    <p>
                      <strong>Fit:</strong> {st.compatibilityScore}%
                    </p>
                    <p>
                      <strong>Skills:</strong> {st.primarySkills.join(', ')}
                    </p>
                    <p>
                      <strong>Availability:</strong> {st.availability}
                    </p>
                    <p>
                      <strong>Contributes:</strong> {st.contributionToTeam.contributesSkills.join(', ')}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A] space-y-4">
            <h3 className="font-display text-base font-bold">
              Confirm {confirmDelete.kind === 'project' ? 'Project Deletion' : 'Member Removal'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Are you sure you want to remove <strong>{confirmDelete.label}</strong>?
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
                className="rounded-full bg-[#FF4D8D] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
