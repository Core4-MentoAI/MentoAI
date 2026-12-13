import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  Calendar,
  Compass,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Play,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Upload,
  User,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { BackendWorkspace } from '../components/BackendWorkspace';
import { SkillBridgeLogo } from '../components/SkillBridgeLogo';
import { LogoutConfirmModal } from '../components/auth/LogoutConfirmModal';
import { SkillPassportPage } from './SkillPassportPage';
import { InternshipMatchingPage } from './InternshipMatchingPage';
import { TeamBuilderPage } from './TeamBuilderPage';
import { CareerGuidancePage } from './CareerGuidancePage';
import { AcademicCompanionPage } from './AcademicCompanionPage';
import { SettingsPage, ThemeChoice } from './SettingsPage';
import { NotificationsPage } from './NotificationsPage';
import {
  ACQUIRED_SKILLS,
  AI_RECOMMENDATIONS,
  COMPLETED_PROJECTS,
  ENROLLED_COURSES,
  RECENT_LEARNING_ACTIVITY,
  RECOMMENDED_INTERNSHIPS,
  SKILL_DISTRIBUTION_DATA,
  SKILL_GAPS,
  SKILL_PROGRESS_DATA,
  UPCOMING_DEADLINES,
  WEEKLY_LEARNING_DATA,
} from '../data/dashboardMock';

interface DashboardShellPageProps {
  sectionTitle: string;
}

type StatDetailKey = 'courses' | 'skills' | 'projects' | 'internships' | null;

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Academic Companion', to: '/companion', icon: BookOpen },
  { label: 'Skill Passport', to: '/passport', icon: ShieldCheck },
  { label: 'Career Guidance', to: '/career', icon: Compass },
  { label: 'Internship Matching', to: '/internships', icon: BriefcaseBusiness },
  { label: 'Team Builder', to: '/teams', icon: Users },
];

const TypewriterName: React.FC<{ text: string }> = ({ text }) => {
  const shouldReduceMotion = useReducedMotion();
  const [displayed, setDisplayed] = useState(shouldReduceMotion ? text : '');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayed(text);
      return;
    }

    let timeout: ReturnType<typeof setTimeout>;
    if (!deleting && displayed.length < text.length) {
      timeout = setTimeout(() => {
        setDisplayed(text.slice(0, displayed.length + 1));
      }, 95);
    } else if (!deleting && displayed.length === text.length) {
      timeout = setTimeout(() => setDeleting(true), 1900);
    } else if (deleting && displayed.length > 0) {
      timeout = setTimeout(() => {
        setDisplayed(text.slice(0, displayed.length - 1));
      }, 55);
    } else {
      timeout = setTimeout(() => setDeleting(false), 380);
    }

    return () => clearTimeout(timeout);
  }, [displayed, deleting, text, shouldReduceMotion]);

  return (
    <span className="inline-flex items-center">
      <span className="bg-gradient-to-r from-[#007BA7] via-[#00A8E8] to-[#FF4D8D] bg-clip-text text-transparent">
        {displayed}
      </span>
      {!shouldReduceMotion && (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-[0.95em] w-[2.5px] bg-[#FF4D8D] animate-pulse"
        />
      )}
    </span>
  );
};

export const DashboardShellPage: React.FC<DashboardShellPageProps> = ({ sectionTitle }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Persist sidebar collapsed state across dashboard navigation
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return sessionStorage.getItem('mentoai_sidebar_collapsed') === '1';
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [activeStatDetail, setActiveStatDetail] = useState<StatDetailKey>(null);
  const [detailModal, setDetailModal] = useState<{ title: string; body: string } | null>(null);

  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('mentoai_theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('mentoai_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Restore saved accent color across reloads & all dashboard routes
  useEffect(() => {
    try {
      const raw = localStorage.getItem('mentoai_settings_v1');
      if (!raw) return;
      const parsed = JSON.parse(raw) as { appearance?: { accent?: string } };
      const accent = parsed?.appearance?.accent;
      if (accent === '#007BA7' || accent === '#00A8E8' || accent === '#FF4D8D') {
        const glowMap: Record<string, string> = {
          '#007BA7': 'rgba(0, 123, 167, 0.55)',
          '#00A8E8': 'rgba(0, 168, 232, 0.55)',
          '#FF4D8D': 'rgba(255, 77, 141, 0.5)',
        };
        document.documentElement.style.setProperty('--mento-accent', accent);
        document.documentElement.style.setProperty('--mento-accent-glow', glowMap[accent]);
      }
    } catch {}
  }, []);

  useEffect(() => {
    sessionStorage.setItem('mentoai_sidebar_collapsed', collapsed ? '1' : '0');
  }, [collapsed]);

  // Reset detail sub-view when switching top-level route away from /dashboard
  useEffect(() => {
    if (location.pathname !== '/dashboard') {
      setActiveStatDetail(null);
    }
  }, [location.pathname]);

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) || 'Aarav Sharma';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const isHomeDashboard = location.pathname === '/dashboard';

  const avgCourseProgress = Math.round(
    ENROLLED_COURSES.reduce((sum, c) => sum + c.progress, 0) / ENROLLED_COURSES.length
  );

  // Interactive horizontal overview stats derived directly from centralized data
  const overviewStats = [
    {
      key: 'courses' as const,
      label: 'Courses in Progress',
      value: ENROLLED_COURSES.length,
      sub: `${avgCourseProgress}% avg completion`,
      icon: GraduationCap,
      color: 'text-[#007BA7] dark:text-[#00A8E8]',
    },
    {
      key: 'skills' as const,
      label: 'Skills Acquired',
      value: ACQUIRED_SKILLS.length,
      sub: 'Across 5 core domains',
      icon: Award,
      color: 'text-[#FF4D8D]',
    },
    {
      key: 'projects' as const,
      label: 'Projects Completed',
      value: COMPLETED_PROJECTS.length,
      sub: 'Backed by GitHub repos',
      icon: FolderGit2,
      color: 'text-[#007BA7] dark:text-[#00A8E8]',
    },
    {
      key: 'internships' as const,
      label: 'Internship Matches',
      value: RECOMMENDED_INTERNSHIPS.length,
      sub: 'Illustrative compatibility',
      icon: BriefcaseBusiness,
      color: 'text-[#FF4D8D]',
    },
  ];

  const quickActions = [
    { label: 'Ask AI Assistant', desc: 'Solve doubts & summarize notes', to: '/companion', icon: Bot },
    { label: 'Upload Study Material', desc: 'Add PDFs or lecture notes', to: '/companion', icon: Upload },
    { label: 'Update Skill Passport', desc: 'Attach repos & certificates', to: '/passport', icon: ShieldCheck },
    { label: 'Explore Internships', desc: 'Check compatibility matches', to: '/internships', icon: BriefcaseBusiness },
    { label: 'Find Project Teammates', desc: 'Build balanced hackathon teams', to: '/teams', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-[#E9EFF5] text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-slate-100 flex transition-colors duration-200">
      {/* Desktop Left Sidebar — Clicking MentoAI Logo toggles expand/collapse */}
      <aside
        className={`hidden lg:flex flex-col justify-between border-r border-slate-300/70 dark:border-white/10 bg-[#F3F6FA] dark:bg-[#0E0F12] transition-all duration-300 sticky top-0 h-screen z-30 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="p-4 space-y-7">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'px-1'}`}>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Click logo to expand sidebar' : 'Click logo to collapse sidebar'}
              className="rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007BA7]"
            >
              <SkillBridgeLogo compact={collapsed} />
            </button>
          </div>

          <nav className="space-y-1.5" aria-label="Dashboard navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => {
                    if (item.to === '/dashboard') setActiveStatDetail(null);
                  }}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#007BA7]/12 text-[#007BA7] ring-1 ring-[#007BA7]/25 dark:bg-[#007BA7]/20 dark:text-[#38BDF8]'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-[#0A0A0A] dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                    } ${collapsed ? 'justify-center' : ''}`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}

                  {/* Tooltip when collapsed */}
                  {collapsed && (
                    <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-[#0A0A0A] opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:border-white/15 dark:bg-[#111111] dark:text-white z-50">
                      {item.label}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-slate-200 dark:border-white/10 space-y-1">
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <Settings className="h-[18px] w-[18px] shrink-0 text-[#007BA7] dark:text-[#00A8E8]" />
            {!collapsed && <span className="truncate">Settings</span>}
            {collapsed && (
              <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-[#111D26] px-3 py-1.5 text-sm font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 border border-[#007BA7]/40 z-50">
                Settings
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-[#FF4D8D]/10 hover:text-[#FF4D8D] dark:text-slate-400 dark:hover:bg-[#FF4D8D]/10 dark:hover:text-[#FF4D8D] ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span className="truncate">Logout</span>}
            {collapsed && (
              <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-[#111D26] px-3 py-1.5 text-sm font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 border border-[#FF4D8D]/40 z-50">
                Logout
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-[#F3F6FA] dark:bg-[#0E0F12] border-r border-slate-300/70 dark:border-white/10 flex flex-col justify-between">
            <div className="p-4 space-y-6">
              <div className="flex items-center justify-between">
                <SkillBridgeLogo compact={false} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => {
                        setMobileOpen(false);
                        if (item.to === '/dashboard') setActiveStatDetail(null);
                      }}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold ${
                          isActive
                            ? 'bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                            : 'text-slate-600 dark:text-slate-400'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
            <div className="p-3 border-t border-slate-300/70 dark:border-white/10 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
              >
                <Settings className="h-[18px] w-[18px] shrink-0 text-[#007BA7] dark:text-[#00A8E8]" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setLogoutOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-[#FF4D8D]/10 hover:text-[#FF4D8D] dark:text-slate-400 dark:hover:bg-[#FF4D8D]/10 dark:hover:text-[#FF4D8D]"
              >
                <LogOut className="h-[18px] w-[18px] shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-300/70 dark:border-white/10 bg-[#F3F6FA]/90 dark:bg-[#0A0A0A]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-base sm:text-lg font-bold tracking-tight">
              {sectionTitle}
            </h1>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate('/settings')}
              aria-label="Settings"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 transition-colors"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Toggle Light/Dark mode"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 transition-colors"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-[#007BA7]" />
              )}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 transition-colors"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#FF4D8D]" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-white/10 dark:bg-[#111111] z-40">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/10">
                    <span className="text-xs font-bold">Notifications</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-[#007BA7] hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="mt-2.5 space-y-2 text-xs">
                    <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-white/5">
                      <p className="font-semibold">CS312 FastAPI Quiz due soon</p>
                      <p className="text-[11px] text-slate-500">Due Dec 15, 2026</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-white/5">
                      <p className="font-semibold">Top match: LinearFlow Labs</p>
                      <p className="text-[11px] text-slate-500">91% illustrative compatibility</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('/notifications');
                    }}
                    className="mt-3 w-full rounded-full border border-[#007BA7]/40 bg-[#111D26] py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#007BA7]"
                  >
                    View all notifications
                  </button>
                </div>
              )}
            </div>

            {/* Circular Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label="Open profile menu"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#007BA7] to-[#FF4D8D] text-xs font-bold text-white ring-2 ring-white dark:ring-[#0A0A0A] shadow-sm hover:brightness-110 transition-all"
              >
                {initials}
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#111111] z-40">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-white/10">
                    <p className="text-xs font-bold truncate">{displayName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                  </div>
                  {[
                    { label: 'View Profile', icon: User, action: () => navigate('/passport') },
                    { label: 'Edit Profile', icon: UserCog, action: () => navigate('/settings') },
                    { label: 'Account Settings', icon: Settings, action: () => navigate('/settings') },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          item.action();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setLogoutOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#FF4D8D] hover:bg-[#FF4D8D]/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 max-w-[1400px] w-full mx-auto space-y-10">
          {['/dashboard', '/passport', '/internships', '/teams', '/career', '/companion'].includes(location.pathname) ? (
            <BackendWorkspace />
          ) : location.pathname === '/passport' ? (
            <SkillPassportPage />
          ) : location.pathname === '/internships' ? (
            <InternshipMatchingPage />
          ) : location.pathname === '/teams' ? (
            <TeamBuilderPage />
          ) : location.pathname === '/career' ? (
            <CareerGuidancePage />
          ) : location.pathname === '/companion' ? (
            <AcademicCompanionPage />
          ) : location.pathname === '/settings' ? (
            <SettingsPage
              onThemeChange={(mode: ThemeChoice) => {
                if (mode === 'system') {
                  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  setIsDark(prefersDark);
                } else {
                  setIsDark(mode === 'dark');
                }
              }}
            />
          ) : location.pathname === '/notifications' ? (
            <NotificationsPage />
          ) : !isHomeDashboard ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Dashboard
              </button>
              <div className="border-t border-slate-200 dark:border-white/10 pt-6 space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#007BA7]">
                  MentoAI Module
                </span>
                <h2 className="font-display text-2xl font-bold">{sectionTitle}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                  Active workspace route for <strong>{sectionTitle}</strong>. Your sidebar state is
                  preserved as you navigate across modules.
                </p>
              </div>
            </div>
          ) : activeStatDetail ? (
            /* ================= INTERACTIVE STATISTIC DETAIL SUB-VIEW ================= */
            <motion.section
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setActiveStatDetail(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to Dashboard
                  </button>
                  <h2 className="font-display text-2xl font-bold">
                    {activeStatDetail === 'courses' && `Courses in Progress (${ENROLLED_COURSES.length})`}
                    {activeStatDetail === 'skills' && `Skills Acquired (${ACQUIRED_SKILLS.length})`}
                    {activeStatDetail === 'projects' && `Projects Completed (${COMPLETED_PROJECTS.length})`}
                    {activeStatDetail === 'internships' && `Internship Matches (${RECOMMENDED_INTERNSHIPS.length})`}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeStatDetail === 'courses' &&
                      `Overall completion across active courses: ${avgCourseProgress}%`}
                    {activeStatDetail === 'skills' &&
                      'All acquired skills from your Skill Passport with evidence and proficiency levels.'}
                    {activeStatDetail === 'projects' &&
                      'Completed engineering projects with tech stacks and repository links.'}
                    {activeStatDetail === 'internships' &&
                      'Compatibility scores are illustrative indicators based on your sample Skill Passport, not selection probabilities.'}
                  </p>
                </div>

                {/* Quick switcher pills between the 4 statistics */}
                <div className="flex flex-wrap gap-2">
                  {overviewStats.map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => setActiveStatDetail(st.key)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeStatDetail === st.key
                          ? 'bg-[#007BA7] text-white'
                          : 'border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5'
                      }`}
                    >
                      {st.label} ({st.value})
                    </button>
                  ))}
                </div>
              </div>

              {/* Detail Table / List for Courses */}
              {activeStatDetail === 'courses' && (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {ENROLLED_COURSES.map((course) => (
                    <div
                      key={course.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs font-semibold text-[#007BA7] dark:text-[#00A8E8]">
                            {course.category}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            · Last accessed {course.lastAccessed}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold">{course.name}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Up next: {course.nextLesson}
                        </p>
                      </div>

                      <div className="flex items-center gap-5 shrink-0">
                        <div className="w-36 space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span>Progress</span>
                            <span>{course.progress}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#007BA7]"
                              style={{ width: `${course.progress}%` }}
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('/companion')}
                          className="btn-midnight-cerulean px-4 py-2 text-xs"
                        >
                          Continue Learning
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Detail Table for Skills Acquired */}
              {activeStatDetail === 'skills' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => navigate('/passport')}
                      className="btn-midnight-cerulean px-5 py-2 text-xs group"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#FF4D8D] group-hover:text-white transition-colors" />
                      <span>View Skill Passport</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500">
                          <th className="pb-3 font-semibold">Skill</th>
                          <th className="pb-3 font-semibold">Category</th>
                          <th className="pb-3 font-semibold">Proficiency</th>
                          <th className="pb-3 font-semibold">Assessment / Project Evidence</th>
                          <th className="pb-3 font-semibold">Date Acquired</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {ACQUIRED_SKILLS.map((sk) => (
                          <tr key={sk.id}>
                            <td className="py-3.5 font-semibold pr-4">{sk.name}</td>
                            <td className="py-3.5 text-slate-500 pr-4">{sk.category}</td>
                            <td className="py-3.5 pr-4 w-40">
                              <div className="flex items-center gap-2">
                                <div className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#007BA7]"
                                    style={{ width: `${sk.proficiency}%` }}
                                  />
                                </div>
                                <span className="font-mono">{sk.proficiency}%</span>
                              </div>
                            </td>
                            <td className="py-3.5 text-slate-600 dark:text-slate-300 pr-4">
                              {sk.evidence}
                            </td>
                            <td className="py-3.5 text-slate-500 whitespace-nowrap">
                              {sk.acquiredDate}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Detail List for Projects Completed */}
              {activeStatDetail === 'projects' && (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {COMPLETED_PROJECTS.map((proj) => (
                    <div
                      key={proj.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5"
                    >
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-display text-base font-bold">{proj.title}</h3>
                          <span className="text-[11px] text-slate-400">
                            · Completed {proj.completionDate}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {proj.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {proj.technologies.map((t) => (
                            <span
                              key={t}
                              className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#007BA7] dark:text-slate-400"
                        >
                          GitHub <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setDetailModal({
                              title: proj.title,
                              body: `${proj.description} Technologies: ${proj.technologies.join(
                                ', '
                              )}. Repository: ${proj.githubUrl}`,
                            })
                          }
                          className="rounded-full border border-[#007BA7]/40 px-4 py-1.5 text-xs font-semibold text-[#007BA7] hover:bg-[#007BA7]/10 dark:text-[#00A8E8]"
                        >
                          View Project
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Detail List for Internship Matches */}
              {activeStatDetail === 'internships' && (
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {RECOMMENDED_INTERNSHIPS.map((intern) => (
                    <div
                      key={intern.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#007BA7] dark:text-[#00A8E8]">
                            {intern.company}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            · {intern.location} · {intern.stipend} · Deadline: {intern.deadline}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold">{intern.role}</h3>
                        <div className="flex flex-wrap gap-1.5">
                          {intern.requiredSkills.map((sk) => (
                            <span
                              key={sk}
                              className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <p className="font-display text-lg font-bold text-[#FF4D8D]">
                            {intern.compatibilityScore}%
                          </p>
                          <p className="text-[10px] text-slate-400">Compatibility</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDetailModal({
                              title: `${intern.role} — ${intern.company}`,
                              body: `${intern.reason} (${intern.compatibilityScore}% illustrative compatibility score). Deadline: ${intern.deadline}.`,
                            })
                          }
                          className="btn-midnight-cerulean px-4 py-2 text-xs"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.section>
          ) : (
            /* ================= MAIN HOME DASHBOARD (SPACIOUS & MINIMAL) ================= */
            <>
              {/* Section 1: Welcome Area */}
              <section className="flex flex-col justify-between gap-5 pb-6 border-b border-slate-200 dark:border-white/10 sm:flex-row sm:items-end">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-[#007BA7]" />
                    <span>{todayFormatted}</span>
                  </div>
                  <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                    <span className="text-[#0A0A0A] dark:text-white">Welcome back, </span>
                    <TypewriterName text={`${displayName}!`} />
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    You&apos;re averaging {avgCourseProgress}% across your active courses with{' '}
                    {ACQUIRED_SKILLS.length} skills tracked in your growth profile.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/companion')}
                  className="shrink-0 btn-midnight-cerulean px-6 py-3 text-sm group"
                >
                  <Play className="h-4 w-4 fill-current text-[#FF4D8D] group-hover:text-white transition-colors" />
                  <span>Continue Learning</span>
                </button>
              </section>

              {/* Section 2: Student Overview (Minimal Horizontal Interactive Strip — No Boxed Cards) */}
              <section aria-label="Student overview statistics">
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-white/10 border-b border-slate-200 dark:border-white/10 pb-8">
                  {overviewStats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <button
                        key={stat.key}
                        type="button"
                        onClick={() => {
                          if (stat.key === 'courses') {
                            navigate('/companion');
                          } else if (stat.key === 'skills') {
                            navigate('/passport');
                          } else {
                            setActiveStatDetail(stat.key);
                          }
                        }}
                        className="group flex flex-col items-start px-4 py-3 sm:px-6 text-left transition-colors hover:bg-slate-100/70 dark:hover:bg-white/[0.03] first:pl-1"
                      >
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                          <Icon className={`h-4 w-4 ${stat.color}`} />
                          <span>{stat.label}</span>
                        </div>
                        <div className="mt-2 flex items-baseline gap-3">
                          <span className="font-display text-4xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white">
                            {stat.value}
                          </span>
                          <span className="text-xs font-medium text-[#007BA7] opacity-0 group-hover:opacity-100 transition-opacity dark:text-[#00A8E8] inline-flex items-center gap-1">
                            Inspect <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Section 3: Learning Analytics (Spacious, Large, Readable Recharts) */}
              <section className="space-y-10 pb-8 border-b border-slate-200 dark:border-white/10">
                <div className="grid grid-cols-1 gap-10 xl:grid-cols-12 items-center">
                  {/* A. Skill Distribution – Large Donut Chart with Total Skills Centered & Legend Beside */}
                  <div className="xl:col-span-6 space-y-3">
                    <div>
                      <h3 className="font-display text-lg font-bold">Skill Distribution</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Breakdown of your {ACQUIRED_SKILLS.length} acquired skills by domain
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-6">
                      <div className="relative h-72 w-72 shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={SKILL_DISTRIBUTION_DATA}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={72}
                              outerRadius={112}
                              paddingAngle={3}
                            >
                              {SKILL_DISTRIBUTION_DATA.map((entry, idx) => (
                                <Cell key={idx} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(val: number, name: string) => [`${val}%`, name]}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        {/* Total Skills in Center */}
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white">
                            {ACQUIRED_SKILLS.length}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Total Skills
                          </span>
                        </div>
                      </div>

                      {/* Readable Legend Beside Chart */}
                      <div className="flex-1 w-full space-y-3">
                        {SKILL_DISTRIBUTION_DATA.map((item) => (
                          <div
                            key={item.name}
                            className="flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className="h-3 w-3 rounded-full shrink-0"
                                style={{ backgroundColor: item.color }}
                              />
                              <span className="font-medium text-slate-700 dark:text-slate-200">
                                {item.name}
                              </span>
                            </div>
                            <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">
                              {item.count} ({item.value}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* B. Weekly Learning Activity – Large Line Chart */}
                  <div className="xl:col-span-6 space-y-3">
                    <div>
                      <h3 className="font-display text-lg font-bold">Weekly Learning Activity</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Hours spent learning across Monday to Sunday
                      </p>
                    </div>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={WEEKLY_LEARNING_DATA}
                          margin={{ top: 12, right: 16, left: -10, bottom: 4 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                          <XAxis
                            dataKey="day"
                            tick={{ fontSize: 12, fill: '#94a3b8' }}
                            axisLine={false}
                          />
                          <YAxis
                            unit="h"
                            tick={{ fontSize: 12, fill: '#94a3b8' }}
                            axisLine={false}
                          />
                          <Tooltip formatter={(val: number) => [`${val} hrs`, 'Study Time']} />
                          <Line
                            type="monotone"
                            dataKey="hours"
                            stroke="#007BA7"
                            strokeWidth={3}
                            dot={{ r: 5, fill: '#FF4D8D', strokeWidth: 2, stroke: '#FFFFFF' }}
                            activeDot={{ r: 7 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* C. Skill Progress – Spacious Horizontal Bar Chart */}
                <div className="space-y-3 pt-4 border-t border-slate-200/70 dark:border-white/5">
                  <div>
                    <h3 className="font-display text-lg font-bold">Skill Progress Overview</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Current proficiency percentages across key technical skills
                    </p>
                  </div>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={SKILL_PROGRESS_DATA}
                        layout="vertical"
                        margin={{ top: 8, right: 24, left: 20, bottom: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          horizontal={false}
                          stroke="rgba(148,163,184,0.2)"
                        />
                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          unit="%"
                          tick={{ fontSize: 12, fill: '#94a3b8' }}
                        />
                        <YAxis
                          type="category"
                          dataKey="skill"
                          width={110}
                          tick={{ fontSize: 12, fill: '#94a3b8' }}
                        />
                        <Tooltip formatter={(val: number) => [`${val}%`, 'Proficiency']} />
                        <Bar dataKey="progress" radius={[0, 8, 8, 0]} barSize={22}>
                          {SKILL_PROGRESS_DATA.map((_, idx) => (
                            <Cell
                              key={idx}
                              fill={idx % 2 === 0 ? '#007BA7' : '#00A8E8'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </section>

              {/* Section 4: Recent Learning Activity Table */}
              <section className="space-y-4 pb-8 border-b border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold">Recent Learning Activity</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Jump directly back into your active modules
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStatDetail('courses')}
                    className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                  >
                    View all courses →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500">
                        <th className="pb-3 font-semibold">Course / Topic</th>
                        <th className="pb-3 font-semibold">Category</th>
                        <th className="pb-3 font-semibold">Last Accessed</th>
                        <th className="pb-3 font-semibold">Progress</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {RECENT_LEARNING_ACTIVITY.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-100/50 dark:hover:bg-white/[0.02]">
                          <td className="py-3.5 font-semibold pr-4">{row.topic}</td>
                          <td className="py-3.5 text-slate-500 pr-4">{row.category}</td>
                          <td className="py-3.5 text-slate-500 pr-4 whitespace-nowrap">
                            {row.lastAccessed}
                          </td>
                          <td className="py-3.5 pr-4 w-36">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#007BA7]"
                                  style={{ width: `${row.progress}%` }}
                                />
                              </div>
                              <span className="font-mono">{row.progress}%</span>
                            </div>
                          </td>
                          <td className="py-3.5 pr-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                                row.status === 'Completed'
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                  : 'bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => navigate('/companion')}
                              className="font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                            >
                              {row.status === 'Completed' ? 'Review' : 'Continue'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Section 5: Career & Internship Opportunities (Clean Minimal Rows) */}
              <section className="space-y-4 pb-8 border-b border-slate-200 dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold">
                      Career &amp; Internship Opportunities
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Compatibility scores are illustrative indicators from your sample profile, not
                      probabilities of selection.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStatDetail('internships')}
                    className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                  >
                    View all {RECOMMENDED_INTERNSHIPS.length} matches →
                  </button>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {RECOMMENDED_INTERNSHIPS.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold">{item.role}</span>
                          <span className="text-xs text-slate-500">· {item.company}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {item.requiredSkills.map((sk) => (
                            <span
                              key={sk}
                              className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-5 shrink-0">
                        <span className="rounded-full bg-[#FF4D8D]/15 px-3 py-1 text-xs font-bold text-[#FF4D8D]">
                          {item.compatibilityScore}% Compatibility
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDetailModal({
                              title: `${item.role} — ${item.company}`,
                              body: `${item.reason} Required skills: ${item.requiredSkills.join(
                                ', '
                              )}. Deadline: ${item.deadline}.`,
                            })
                          }
                          className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Section 6: Student Productivity (Clean 3-Column Open Layout, No Excessive Boxes) */}
              <section className="grid grid-cols-1 gap-8 xl:grid-cols-12 xl:divide-x divide-slate-200 dark:divide-white/10 pb-8 border-b border-slate-200 dark:border-white/10">
                {/* AI Learning Recommendations */}
                <div className="xl:col-span-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-[#FF4D8D]" />
                      AI Learning Recommendations
                    </h3>
                    <span className="text-[10px] text-slate-400">Sample AI</span>
                  </div>
                  <div className="space-y-3">
                    {AI_RECOMMENDATIONS.map((rec) => (
                      <div key={rec.id} className="space-y-1 border-l-2 border-[#007BA7] pl-3">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#007BA7]">
                          {rec.type}
                        </span>
                        <p className="text-xs font-bold">{rec.title}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {rec.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/companion')}
                    className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                  >
                    Open Academic Companion →
                  </button>
                </div>

                {/* Upcoming Deadlines */}
                <div className="xl:col-span-4 xl:pl-8 space-y-4">
                  <h3 className="font-display text-base font-bold">Upcoming Deadlines</h3>
                  <div className="divide-y divide-slate-100 dark:divide-white/5">
                    {UPCOMING_DEADLINES.map((dl) => (
                      <div key={dl.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div>
                          <p className="text-xs font-semibold">{dl.title}</p>
                          <p className="text-[11px] text-slate-500">{dl.date}</p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            dl.priority === 'High'
                              ? 'bg-[#FF4D8D]/15 text-[#FF4D8D]'
                              : dl.priority === 'Medium'
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                          }`}
                        >
                          {dl.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skill Gap Overview */}
                <div className="xl:col-span-4 xl:pl-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold flex items-center gap-1.5">
                      <Target className="h-4 w-4 text-[#007BA7]" />
                      Skill Gap Overview
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigate('/career')}
                      className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
                    >
                      Explore Roadmap →
                    </button>
                  </div>
                  <div className="space-y-3.5">
                    {SKILL_GAPS.map((gap) => (
                      <div key={gap.name} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium">{gap.name}</span>
                          <span className="font-mono text-slate-500">
                            {gap.current}% / {gap.target}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#007BA7] to-[#FF4D8D]"
                            style={{ width: `${gap.current}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Section 7: Quick Actions */}
              <section className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-bold">Quick Actions</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Jump straight into your core MentoAI workflows
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {quickActions.map((qa, idx) => {
                    const Icon = qa.icon;
                    const isRose = idx % 2 === 1;
                    return (
                      <button
                        key={qa.label}
                        type="button"
                        onClick={() => navigate(qa.to)}
                        className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-[#007BA7] hover:shadow-md dark:border-white/10 dark:bg-[#111111] dark:hover:border-[#00A8E8] transition-all"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110 ${
                            isRose
                              ? 'bg-[#FF4D8D]/15 text-[#FF4D8D]'
                              : 'bg-[#007BA7]/15 text-[#007BA7] dark:text-[#00A8E8]'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <span className="block font-display text-sm font-bold text-[#0A0A0A] dark:text-white">
                            {qa.label}
                          </span>
                          <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                            {qa.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </main>
      </div>

      {/* Details Modal */}
      {detailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#111111] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold">{detailModal.title}</h3>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {detailModal.body}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="btn-midnight-cerulean px-5 py-1.5 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <LogoutConfirmModal open={logoutOpen} onClose={() => setLogoutOpen(false)} />
    </div>
  );
};
