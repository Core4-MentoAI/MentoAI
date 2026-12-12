import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Bookmark,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  ExternalLink,
  MapPin,
  Search,
  SlidersHorizontal,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  ApplicationStage,
  INITIAL_IMPROVEMENT_SUGGESTIONS,
  INITIAL_INTERNSHIPS,
  INITIAL_PREFERENCES,
  InternshipListing,
  SkillImprovementItem,
  StudentInternshipPreferences,
  WorkMode,
} from '../data/internshipMatchingMock';
import { PreferencesModal } from '../components/internships/PreferencesModal';
import { MatchDetailsDrawer } from '../components/internships/MatchDetailsDrawer';

const INDIA_LOCATIONS = [
  'All',
  'Remote',
  'Karnataka',
  'Maharashtra',
  'Telangana',
  'Tamil Nadu',
  'Delhi (NCT)',
  'Uttar Pradesh (Noida)',
  'Haryana (Gurugram)',
  'Gujarat',
  'West Bengal',
  'Kerala',
  'Rajasthan',
  'Chandigarh',
];

const CITY_TO_STATE: Record<string, string> = {
  Bengaluru: 'Karnataka',
  Hyderabad: 'Telangana',
  Mumbai: 'Maharashtra',
  Pune: 'Maharashtra',
  Chennai: 'Tamil Nadu',
  Remote: 'Remote',
};

const STIPEND_OPTIONS = [
  { label: 'Stipend: All', value: 'All', min: 0 },
  { label: '₹10,000+', value: '10k+', min: 10000 },
  { label: '₹20,000+', value: '20k+', min: 20000 },
  { label: '₹30,000+', value: '30k+', min: 30000 },
  { label: '₹40,000+', value: '40k+', min: 40000 },
  { label: '₹50,000+', value: '50k+', min: 50000 },
  { label: '₹60,000+', value: '60k+', min: 60000 },
];
const APPLICATION_STAGES: ApplicationStage[] = [
  'Interested',
  'Applied',
  'Assessment',
  'Interview',
  'Offer Received',
  'Rejected',
];

export const InternshipMatchingPage: React.FC = () => {
  const navigate = useNavigate();

  const [preferences, setPreferences] = useState<StudentInternshipPreferences>(INITIAL_PREFERENCES);
  const [listings, setListings] = useState<InternshipListing[]>(INITIAL_INTERNSHIPS);
  const [improvements, setImprovements] = useState<SkillImprovementItem[]>(
    INITIAL_IMPROVEMENT_SUGGESTIONS
  );

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<InternshipListing | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState<'All' | WorkMode>('All');
  const [domainFilter, setDomainFilter] = useState('All');
  const [stipendFilter, setStipendFilter] = useState<string>('All');
  const [durationFilter, setDurationFilter] = useState('All');
  const [eligibilityFilter, setEligibilityFilter] = useState<'All' | 'Fully Eligible'>('All');
  const [onlyStrong, setOnlyStrong] = useState(false);
  const [sortBy, setSortBy] = useState<'best' | 'recent' | 'deadline'>('best');

  // Application Tracker filter
  const [appStageFilter, setAppStageFilter] = useState<'All' | ApplicationStage>('All');

  const strongMatchesCount = useMemo(
    () => listings.filter((l) => l.compatibilityScore >= 80).length,
    [listings]
  );
  const savedListings = useMemo(() => listings.filter((l) => l.saved), [listings]);
  const trackedApplications = useMemo(
    () => listings.filter((l) => l.applicationStage !== 'None'),
    [listings]
  );

  const filteredListings = useMemo(() => {
    return listings
      .filter((l) => {
        const q = searchQuery.trim().toLowerCase();
        const matchQ =
          !q ||
          l.role.toLowerCase().includes(q) ||
          l.company.toLowerCase().includes(q) ||
          l.requiredSkills.some((s) => s.toLowerCase().includes(q));
        const matchLoc =
          locationFilter === 'All' ||
          l.location === locationFilter ||
          CITY_TO_STATE[l.location] === locationFilter;
        const matchMode = modeFilter === 'All' || l.workMode === modeFilter;
        const matchDomain = domainFilter === 'All' || l.domain === domainFilter;
        const minStipend = STIPEND_OPTIONS.find((s) => s.value === stipendFilter)?.min ?? 0;
        const matchStipend = stipendFilter === 'All' || l.stipendAmount >= minStipend;
        const matchDuration = durationFilter === 'All' || l.duration === durationFilter;
        const matchEligibility =
          eligibilityFilter === 'All' ||
          l.eligibilityChecks.every((c) => c.status === 'Eligible');
        const matchStrong = !onlyStrong || l.compatibilityScore >= 80;

        return (
          matchQ &&
          matchLoc &&
          matchMode &&
          matchDomain &&
          matchStipend &&
          matchDuration &&
          matchEligibility &&
          matchStrong
        );
      })
      .sort((a, b) => {
        if (sortBy === 'best') return b.compatibilityScore - a.compatibilityScore;
        if (sortBy === 'deadline') return a.deadline.localeCompare(b.deadline);
        return a.lastUpdated.localeCompare(b.lastUpdated);
      });
  }, [
    listings,
    searchQuery,
    locationFilter,
    modeFilter,
    domainFilter,
    stipendFilter,
    durationFilter,
    eligibilityFilter,
    onlyStrong,
    sortBy,
  ]);

  const filteredApplications = useMemo(() => {
    return trackedApplications.filter(
      (a) => appStageFilter === 'All' || a.applicationStage === appStageFilter
    );
  }, [trackedApplications, appStageFilter]);

  const clearFilters = () => {
    setSearchQuery('');
    setLocationFilter('All');
    setModeFilter('All');
    setDomainFilter('All');
    setStipendFilter('All');
    setDurationFilter('All');
    setEligibilityFilter('All');
    setOnlyStrong(false);
    setSortBy('best');
  };

  const toggleSave = (id: string) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextSaved = !item.saved;
        toast.success(
          nextSaved
            ? `Saved ${item.role} at ${item.company}.`
            : `Removed ${item.company} from saved internships.`
        );
        return {
          ...item,
          saved: nextSaved,
          savedDate: nextSaved ? 'Today' : undefined,
        };
      })
    );
  };

  const updateApplicationStage = (id: string, stage: ApplicationStage) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              applicationStage: stage,
              applicationDate: item.applicationDate || 'Today',
              applicationUpdated: 'Just now',
            }
          : item
      )
    );
    toast.success(`Updated application status to "${stage}".`);
  };

  const toggleImprovementPlan = (id: string) => {
    setImprovements((prev) =>
      prev.map((imp) => {
        if (imp.id !== id) return imp;
        const next = !imp.addedToPlan;
        toast.success(
          next
            ? `Added "${imp.skillName}" to your learning plan.`
            : `Removed "${imp.skillName}" from learning plan.`
        );
        return { ...imp, addedToPlan: next };
      })
    );
  };

  const stageProgressIndex = (stage: ApplicationStage) => {
    const idx = APPLICATION_STAGES.indexOf(stage);
    return idx < 0 ? 0 : idx;
  };

  return (
    <div className="space-y-10">
      {/* 1. Page Header */}
      <section className="flex flex-col justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Find Your Perfect Internship
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Discover opportunities that match your skills, interests, and career goals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setPrefsOpen(true)}
            className="btn-secondary-clean px-4 py-2.5 text-xs"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Edit Preferences
          </button>
          <button
            type="button"
            onClick={() =>
              document.getElementById('saved-internships')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="btn-midnight-cerulean px-5 py-2.5 text-xs group"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#FF4D8D] group-hover:text-white transition-colors" />
            <span>View Saved Internships ({savedListings.length})</span>
          </button>
        </div>
      </section>

      {/* 2. Your Internship Preferences Summary */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-white/10 dark:bg-[#111111]">
        <div className="space-y-1">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#007BA7] dark:text-[#00A8E8]">
            Your Internship Preferences
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            <strong>Roles:</strong> {preferences.preferredRoles.join(', ')} ·{' '}
            <strong>Location:</strong> {preferences.preferredCity} ({preferences.workModes.join('/')}) ·{' '}
            <strong>Eligibility:</strong> {preferences.degree} {preferences.academicYear} (CGPA{' '}
            {preferences.cgpa})
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPrefsOpen(true)}
          className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8] shrink-0"
        >
          Update →
        </button>
      </section>

      {/* 3. Internship Overview (4 Minimal Clickable Stats) */}
      <section aria-label="Internship overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-white/10 border-b border-slate-200 dark:border-white/10 pb-7">
          {[
            {
              label: 'Total Matches',
              value: listings.length,
              sub: 'Illustrative sample roles',
              onClick: () => {
                clearFilters();
                document.getElementById('listings-section')?.scrollIntoView({ behavior: 'smooth' });
              },
            },
            {
              label: 'Strong Matches',
              value: strongMatchesCount,
              sub: '80%+ compatibility',
              onClick: () => {
                setOnlyStrong(true);
                document.getElementById('listings-section')?.scrollIntoView({ behavior: 'smooth' });
              },
            },
            {
              label: 'Saved Internships',
              value: savedListings.length,
              sub: 'Bookmarked to review',
              onClick: () =>
                document.getElementById('saved-internships')?.scrollIntoView({ behavior: 'smooth' }),
            },
            {
              label: 'Applications in Progress',
              value: trackedApplications.length,
              sub: 'Tracked stages',
              onClick: () =>
                document.getElementById('my-applications')?.scrollIntoView({ behavior: 'smooth' }),
            },
          ].map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={stat.onClick}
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

      {/* 4. Search & Filters */}
      <section id="listings-section" className="space-y-4">
        <div className="space-y-3">
          <div className="relative w-full max-w-2xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by internship role, company, or skill..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-white/15 dark:bg-white/5"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              {INDIA_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'All' ? 'Location: All India' : loc}
                </option>
              ))}
            </select>

            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'All' | WorkMode)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">Mode: All</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>

            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">Domain: All</option>
              <option value="Web Development">Web Development</option>
              <option value="Artificial Intelligence">Artificial Intelligence</option>
              <option value="Data Science">Data Science</option>
              <option value="Cloud Computing">Cloud Computing</option>
            </select>

            <select
              value={stipendFilter}
              onChange={(e) => setStipendFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              {STIPEND_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">Duration: All</option>
              <option value="1 Month">1 Month</option>
              <option value="2 Months">2 Months</option>
              <option value="3 Months">3 Months</option>
              <option value="4 Months">4 Months</option>
              <option value="6 Months">6 Months</option>
              <option value="12 Months">12 Months</option>
            </select>

            <select
              value={eligibilityFilter}
              onChange={(e) =>
                setEligibilityFilter(e.target.value as 'All' | 'Fully Eligible')
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">Eligibility: All</option>
              <option value="Fully Eligible">Fully Eligible</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'best' | 'recent' | 'deadline')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="best">Sort: Best Match</option>
              <option value="recent">Sort: Recently Added</option>
              <option value="deadline">Sort: Deadline</option>
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[#FF4D8D] hover:underline px-2"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* 5. Recommended Internship Listings */}
        {filteredListings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-xs text-slate-500 dark:border-white/15">
            No sample internships match your current filters. Click &ldquo;Clear Filters&rdquo; to
            reset.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredListings.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#111111] space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${item.logoBg}`}
                      >
                        {item.logoInitials}
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold">{item.role}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.company} ·{' '}
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {item.location} ({item.workMode})
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="rounded-full bg-[#FF4D8D]/15 px-3 py-1 text-xs font-bold text-[#FF4D8D]">
                        {item.compatibilityScore}% Fit
                      </span>
                      <p className="mt-1 text-[10px] text-slate-400">Illustrative</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                    <span>
                      <strong>Stipend:</strong> {item.stipend}
                    </span>
                    <span>
                      <strong>Duration:</strong> {item.duration}
                    </span>
                    <span>
                      <strong>Deadline:</strong> {item.deadline}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {item.requiredSkills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Source: {item.listingSource} · Updated {item.lastUpdated}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSave(item.id)}
                      aria-label={item.saved ? 'Unsave internship' : 'Save internship'}
                      className={`btn-secondary-clean px-3 py-1.5 text-xs ${
                        item.saved ? 'border-[#FF4D8D]/50 text-[#FF4D8D]' : ''
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${item.saved ? 'fill-current' : ''}`} />
                      <span>{item.saved ? 'Saved' : 'Save'}</span>
                    </button>

                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary-clean px-3 py-1.5 text-xs"
                    >
                      <span>View Opportunity</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedListing(item)}
                    className="btn-midnight-cerulean px-4 py-1.5 text-xs"
                  >
                    View Match Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 7. Saved Internships */}
      <section
        id="saved-internships"
        className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10 scroll-mt-20"
      >
        <h3 className="font-display text-lg font-bold">
          Saved Internships ({savedListings.length})
        </h3>
        {savedListings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-white/15">
            You haven&apos;t saved any internships yet. Click the bookmark button on any listing
            above to save it here.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {savedListings.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-display text-sm font-bold">
                    {item.role} — {item.company}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.compatibilityScore}% Match · Deadline: {item.deadline} · Saved{' '}
                    {item.savedDate || 'Recently'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedListing(item)}
                    className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSave(item.id)}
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

      {/* 8. Application Tracking */}
      <section
        id="my-applications"
        className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">My Applications</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track your application stages manually across roles
            </p>
          </div>
          <select
            value={appStageFilter}
            onChange={(e) => setAppStageFilter(e.target.value as 'All' | ApplicationStage)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
          >
            <option value="All">Stage: All</option>
            {APPLICATION_STAGES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-white/10">
          {filteredApplications.map((app) => {
            const idx = stageProgressIndex(app.applicationStage);
            return (
              <div key={app.id} className="py-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-bold">
                      {app.role} — {app.company}
                    </p>
                    <p className="text-xs text-slate-500">
                      Applied: {app.applicationDate} · Last updated: {app.applicationUpdated}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <select
                      value={app.applicationStage}
                      onChange={(e) =>
                        updateApplicationStage(app.id, e.target.value as ApplicationStage)
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold dark:border-white/15 dark:bg-[#111111]"
                      aria-label="Update application status"
                    >
                      {APPLICATION_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setSelectedListing(app)}
                      className="btn-secondary-clean px-3 py-1.5 text-xs"
                    >
                      View Details
                    </button>
                  </div>
                </div>

                {/* Horizontal Stage Timeline */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {APPLICATION_STAGES.slice(0, 5).map((st, sIdx) => {
                    const reached = app.applicationStage !== 'Rejected' && sIdx <= idx;
                    return (
                      <div key={st} className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            reached
                              ? 'bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                              : 'bg-slate-100 text-slate-400 dark:bg-white/5'
                          }`}
                        >
                          {st}
                        </span>
                        {sIdx < 4 && (
                          <span className="h-px w-4 bg-slate-200 dark:bg-white/10" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. Improve Your Internship Match */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#FF4D8D]" />
              <h3 className="font-display text-lg font-bold">Improve Your Internship Match</h3>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-white/10">
                Illustrative Recommendations
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add high-impact skills to your learning plan to strengthen future compatibility.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/career')}
            className="btn-secondary-clean px-4 py-2 text-xs"
          >
            <Compass className="h-3.5 w-3.5 text-[#007BA7]" />
            Explore Skill Roadmap
          </button>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-white/10">
          {improvements.map((imp) => (
            <div
              key={imp.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold">{imp.skillName}</span>
                  <span className="text-xs text-slate-500">· Recommended for {imp.relatedRoles}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                    {imp.currentStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Suggested Resource: {imp.suggestedResource}
                </p>
              </div>

              <button
                type="button"
                onClick={() => toggleImprovementPlan(imp.id)}
                className={
                  imp.addedToPlan
                    ? 'btn-secondary-clean px-4 py-1.5 text-xs text-emerald-600 dark:text-emerald-400'
                    : 'btn-midnight-cerulean px-4 py-1.5 text-xs'
                }
              >
                {imp.addedToPlan ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Added to Plan
                  </>
                ) : (
                  'Add to Learning Plan'
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Modals & Drawers */}
      <PreferencesModal
        open={prefsOpen}
        initial={preferences}
        onClose={() => setPrefsOpen(false)}
        onSave={(next) => {
          setPreferences(next);
          toast.success('Internship preferences saved!');
        }}
      />

      <MatchDetailsDrawer
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
        onExploreResources={() => {
          setSelectedListing(null);
          navigate('/companion');
        }}
      />
    </div>
  );
};
