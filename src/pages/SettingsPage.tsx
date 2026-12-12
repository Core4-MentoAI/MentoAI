import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  AlertTriangle,
  Bell,
  Camera,
  Check,
  Database,
  Download,
  Eye,
  EyeOff,
  History,
  Link2,
  Lock,
  LogOut,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Save,
  Shield,
  Smartphone,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type ThemeChoice = 'light' | 'dark' | 'system';

interface SettingsPageProps {
  onThemeChange?: (mode: ThemeChoice) => void;
}

type SettingsSectionId =
  | 'account'
  | 'security'
  | 'notifications'
  | 'appearance'
  | 'privacy'
  | 'connections'
  | 'data';

interface AccountData {
  fullName: string;
  email: string;
  college: string;
  branch: string;
  academicYear: string;
  graduationYear: string;
  avatarUrl: string | null;
}

interface NotificationPrefs {
  academicReminders: boolean;
  studyPlanReminders: boolean;
  skillRecommendations: boolean;
  internshipOpportunities: boolean;
  applicationUpdates: boolean;
  teamConnectionRequests: boolean;
  teamInvitations: boolean;
  campusAnnouncements: boolean;
  productUpdates: boolean;
  emailEnabled: boolean;
  inAppEnabled: boolean;
}

interface AppearancePrefs {
  theme: ThemeChoice;
  accent: '#007BA7' | '#00A8E8' | '#FF4D8D';
  fontSize: 'small' | 'medium' | 'large';
  density: 'compact' | 'comfortable';
}

interface PrivacyPrefs {
  visibility: 'public' | 'college' | 'private';
  showSkills: boolean;
  showProjects: boolean;
  showEducation: boolean;
  allowConnections: boolean;
  teamBuilderDiscovery: boolean;
  shareSkillPassport: boolean;
}

interface ConnectedState {
  google: boolean;
  github: boolean;
}

interface StoredSettings {
  account: AccountData;
  notifications: NotificationPrefs;
  appearance: AppearancePrefs;
  privacy: PrivacyPrefs;
  connections: ConnectedState;
  twoFactorDemo: boolean;
}

const STORAGE_KEY = 'mentoai_settings_v1';

const DEFAULT_NOTIFICATIONS: NotificationPrefs = {
  academicReminders: true,
  studyPlanReminders: true,
  skillRecommendations: true,
  internshipOpportunities: true,
  applicationUpdates: true,
  teamConnectionRequests: true,
  teamInvitations: true,
  campusAnnouncements: true,
  productUpdates: false,
  emailEnabled: true,
  inAppEnabled: true,
};

const DEFAULT_APPEARANCE: AppearancePrefs = {
  theme: 'dark',
  accent: '#007BA7',
  fontSize: 'medium',
  density: 'comfortable',
};

const DEFAULT_PRIVACY: PrivacyPrefs = {
  visibility: 'college',
  showSkills: true,
  showProjects: true,
  showEducation: true,
  allowConnections: true,
  teamBuilderDiscovery: true,
  shareSkillPassport: true,
};

const SAMPLE_SESSIONS = [
  {
    id: 'sess-1',
    device: 'Windows PC · Chrome Browser',
    location: 'Bhubaneswar, India (Sample)',
    lastActive: 'Active now',
    current: true,
  },
  {
    id: 'sess-2',
    device: 'Android Phone · Mobile Web',
    location: 'Bhubaneswar, India (Sample)',
    lastActive: '2 hours ago',
    current: false,
  },
  {
    id: 'sess-3',
    device: 'MacBook Air · Safari',
    location: 'Campus Wi-Fi (Sample)',
    lastActive: 'Yesterday, 6:42 PM',
    current: false,
  },
];

const SAMPLE_ACTIVITY = [
  { id: 'act-1', action: 'Updated Skill Passport evidence', time: 'Today, 11:20 AM' },
  { id: 'act-2', action: 'Viewed Frontend Developer Intern match details', time: 'Yesterday, 4:05 PM' },
  { id: 'act-3', action: 'Signed in from Windows PC (Demo session)', time: 'Dec 10, 2026' },
];

const SECTIONS: {
  id: SettingsSectionId;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'account', label: 'Account Settings', desc: 'Profile & college info', icon: User },
  { id: 'security', label: 'Security & Login', desc: 'Password, sessions & 2FA', icon: Lock },
  { id: 'notifications', label: 'Notifications', desc: 'Alerts & channels', icon: Bell },
  { id: 'appearance', label: 'Appearance', desc: 'Theme, accent & scale', icon: Palette },
  { id: 'privacy', label: 'Privacy & Visibility', desc: 'Sharing & discovery', icon: Shield },
  { id: 'connections', label: 'Connected Accounts', desc: 'Google & GitHub', icon: Link2 },
  { id: 'data', label: 'Data & Account', desc: 'Export, activity & delete', icon: Database },
];

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}> = ({ checked, onChange, label, description }) => (
  <div className="flex items-start justify-between gap-4 py-3.5">
    <div className="space-y-0.5">
      <p className="text-sm font-medium text-slate-900 dark:text-white">{label}</p>
      {description && (
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus:outline-none ${
        checked
          ? 'border-[var(--mento-accent)] bg-[var(--mento-accent)]'
          : 'border-slate-300 bg-slate-200 dark:border-white/15 dark:bg-white/10'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

export const SettingsPage: React.FC<SettingsPageProps> = ({ onThemeChange }) => {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeSection, setActiveSection] = useState<SettingsSectionId>('account');

  const initialAccount: AccountData = useMemo(
    () => ({
      fullName: (user?.user_metadata?.full_name as string) || 'Aarav Sharma',
      email: user?.email || 'aarav.sharma@university.edu',
      college: (user?.user_metadata?.college as string) || 'National Institute of Technology',
      branch: 'B.Tech Computer Science & Engineering',
      academicYear: '3rd Year',
      graduationYear: '2027',
      avatarUrl: null,
    }),
    [user]
  );

  const loadStored = (): StoredSettings => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredSettings>;
        return {
          account: { ...initialAccount, ...(parsed.account ?? {}) },
          notifications: { ...DEFAULT_NOTIFICATIONS, ...(parsed.notifications ?? {}) },
          appearance: { ...DEFAULT_APPEARANCE, ...(parsed.appearance ?? {}) },
          privacy: { ...DEFAULT_PRIVACY, ...(parsed.privacy ?? {}) },
          connections: { google: false, github: false, ...(parsed.connections ?? {}) },
          twoFactorDemo: Boolean(parsed.twoFactorDemo),
        };
      }
    } catch {}
    const savedTheme = localStorage.getItem('mentoai_theme');
    return {
      account: initialAccount,
      notifications: DEFAULT_NOTIFICATIONS,
      appearance: {
        ...DEFAULT_APPEARANCE,
        theme: savedTheme === 'light' ? 'light' : 'dark',
      },
      privacy: DEFAULT_PRIVACY,
      connections: { google: false, github: false },
      twoFactorDemo: false,
    };
  };

  const [saved, setSaved] = useState<StoredSettings>(loadStored);
  const [draftAccount, setDraftAccount] = useState<AccountData>(saved.account);
  const [editingAccount, setEditingAccount] = useState(false);

  const [draftNotifs, setDraftNotifs] = useState<NotificationPrefs>(saved.notifications);
  const [appearance, setAppearance] = useState<AppearancePrefs>(saved.appearance);
  const [privacy, setPrivacy] = useState<PrivacyPrefs>(saved.privacy);
  const [connections, setConnections] = useState<ConnectedState>(saved.connections);
  const [twoFactorDemo, setTwoFactorDemo] = useState<boolean>(saved.twoFactorDemo);

  // Security password form (never stored or logged)
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [sessions, setSessions] = useState(SAMPLE_SESSIONS);

  // Modals
  const [confirmSignOutOthers, setConfirmSignOutOthers] = useState(false);
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [clearPrefsOpen, setClearPrefsOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const persistAll = (next: StoredSettings) => {
    setSaved(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  // Apply root font size preference live
  useEffect(() => {
    const html = document.documentElement;
    html.style.fontSize =
      appearance.fontSize === 'small'
        ? '14.5px'
        : appearance.fontSize === 'large'
          ? '17px'
          : '16px';
    return () => {
      html.style.fontSize = '';
    };
  }, [appearance.fontSize]);

  // Apply accent color CSS variable live
  useEffect(() => {
    const root = document.documentElement;
    const glowMap: Record<AppearancePrefs['accent'], string> = {
      '#007BA7': 'rgba(0, 123, 167, 0.55)',
      '#00A8E8': 'rgba(0, 168, 232, 0.55)',
      '#FF4D8D': 'rgba(255, 77, 141, 0.5)',
    };
    root.style.setProperty('--mento-accent', appearance.accent);
    root.style.setProperty('--mento-accent-glow', glowMap[appearance.accent]);
  }, [appearance.accent]);

  // Password strength calculation
  const pwdChecks = useMemo(
    () => ({
      length: newPwd.length >= 8,
      upper: /[A-Z]/.test(newPwd),
      number: /\d/.test(newPwd),
      symbol: /[^A-Za-z0-9]/.test(newPwd),
    }),
    [newPwd]
  );
  const pwdStrength = Object.values(pwdChecks).filter(Boolean).length;
  const pwdLabel =
    pwdStrength <= 1 ? 'Weak' : pwdStrength === 2 ? 'Fair' : pwdStrength === 3 ? 'Good' : 'Strong';

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDraftAccount((prev) => ({ ...prev, avatarUrl: String(reader.result) }));
      setEditingAccount(true);
      toast.success('Profile photo updated (click Save Changes to persist).');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftAccount.fullName.trim() || !draftAccount.email.trim()) {
      toast.error('Full name and email address are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draftAccount.email.trim())) {
      toast.error('Please enter a valid email address.');
      return;
    }
    persistAll({ ...saved, account: draftAccount });
    setEditingAccount(false);
    toast.success('Account changes saved locally (frontend demonstration).');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPwd || !newPwd || !confirmPwd) {
      toast.error('Please fill out all password fields.');
      return;
    }
    if (pwdStrength < 3) {
      toast.error('Please choose a stronger password meeting at least 3 requirements.');
      return;
    }
    if (newPwd !== confirmPwd) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    toast.success('Password update validated (demo UI — no real password stored or changed).');
  };

  const handleThemeSelect = (mode: ThemeChoice) => {
    const nextAppearance = { ...appearance, theme: mode };
    setAppearance(nextAppearance);
    persistAll({ ...saved, appearance: nextAppearance });
    onThemeChange?.(mode);
    toast.success(`Theme switched to ${mode === 'system' ? 'System Default' : mode}.`);
  };

  const handleDownloadData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'Local frontend demonstration snapshot from MentoAI Settings.',
      settings: saved,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mentoai-settings-data.json';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded your local MentoAI settings snapshot.');
  };

  const initials = draftAccount.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-slate-300/70 pb-5 dark:border-white/10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0A0A] dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your account, preferences, privacy, and notifications.
        </p>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        {/* Left Settings Navigation */}
        <nav
          aria-label="Settings sections"
          className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 lg:sticky lg:top-24"
        >
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`group flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all ${
                  active
                    ? 'bg-[#111D26] text-white border border-[var(--mento-accent)] shadow-[0_0_12px_rgba(0,123,167,0.18)]'
                    : 'border border-transparent text-slate-700 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/5'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-[#FF4D8D]' : 'text-[#007BA7] dark:text-[#00A8E8]'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold whitespace-nowrap">{sec.label}</p>
                  <p
                    className={`hidden lg:block text-[11px] truncate ${
                      active ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {sec.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Right Panel */}
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={`rounded-2xl border border-slate-300/70 bg-[#F8FAFC] dark:border-white/10 dark:bg-[#111111] ${
            appearance.density === 'compact' ? 'p-5' : 'p-6 sm:p-8'
          }`}
        >
          {/* A. ACCOUNT SETTINGS */}
          {activeSection === 'account' && (
            <form onSubmit={handleSaveAccount} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
                <div>
                  <h2 className="font-display text-xl font-bold">Account Settings</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Update your profile details (saved locally in this frontend demo).
                  </p>
                </div>
                {!editingAccount && (
                  <button
                    type="button"
                    onClick={() => setEditingAccount(true)}
                    className="btn-midnight-cerulean px-4 py-2 text-xs"
                  >
                    <User className="h-3.5 w-3.5 text-[#FF4D8D]" />
                    Edit Profile
                  </button>
                )}
              </div>

              {/* Avatar */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative h-20 w-20 rounded-full overflow-hidden border-2 border-[#007BA7] bg-[#111D26] flex items-center justify-center text-xl font-bold text-white">
                  {draftAccount.avatarUrl ? (
                    <img
                      src={draftAccount.avatarUrl}
                      alt={draftAccount.fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-secondary-clean px-3.5 py-1.5 text-xs"
                    >
                      <Camera className="h-3.5 w-3.5 text-[#007BA7] dark:text-[#00A8E8]" />
                      Upload Photo
                    </button>
                    {draftAccount.avatarUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setDraftAccount((prev) => ({ ...prev, avatarUrl: null }));
                          setEditingAccount(true);
                        }}
                        className="btn-secondary-clean px-3 py-1.5 text-xs text-[#FF4D8D]"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">JPG, PNG, or WebP. Stored locally only.</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'fullName', label: 'Full Name', type: 'text' },
                  { key: 'email', label: 'Email Address', type: 'email' },
                  { key: 'college', label: 'College / University', type: 'text' },
                  { key: 'branch', label: 'Course / Branch', type: 'text' },
                  { key: 'academicYear', label: 'Current Academic Year', type: 'text' },
                  { key: 'graduationYear', label: 'Graduation Year', type: 'text' },
                ].map((field) => (
                  <label key={field.key} className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {field.label}
                    </span>
                    <input
                      type={field.type}
                      disabled={!editingAccount}
                      value={draftAccount[field.key as keyof AccountData] ?? ''}
                      onChange={(e) =>
                        setDraftAccount((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0A0A0A] outline-none transition-colors focus:border-[#007BA7] disabled:bg-slate-100 disabled:text-slate-500 dark:border-white/15 dark:bg-[#0A0A0A] dark:text-white dark:disabled:bg-white/[0.03] dark:disabled:text-slate-400"
                    />
                  </label>
                ))}
              </div>

              {editingAccount && (
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
                  <button type="submit" className="btn-midnight-cerulean px-5 py-2 text-xs">
                    <Save className="h-3.5 w-3.5 text-[#FF4D8D]" />
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftAccount(saved.account);
                      setEditingAccount(false);
                      toast.info('Changes discarded.');
                    }}
                    className="btn-secondary-clean px-4 py-2 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </form>
          )}

          {/* B. SECURITY & LOGIN */}
          {activeSection === 'security' && (
            <div className="space-y-8">
              <div className="border-b border-slate-200 pb-4 dark:border-white/10">
                <h2 className="font-display text-xl font-bold">Security & Login</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage your password, sessions, and two-factor authentication (UI demonstration).
                </p>
              </div>

              {/* Change Password */}
              <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
                <h3 className="font-display text-base font-bold">Change Password</h3>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Current Password
                  </span>
                  <div className="relative">
                    <input
                      type={showCurrent ? 'text' : 'password'}
                      value={currentPwd}
                      onChange={(e) => setCurrentPwd(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#007BA7] dark:border-white/15 dark:bg-[#0A0A0A]"
                    />
                    <button
                      type="button"
                      aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                      onClick={() => setShowCurrent((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                    >
                      {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    New Password
                  </span>
                  <div className="relative">
                    <input
                      type={showNew ? 'text' : 'password'}
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#007BA7] dark:border-white/15 dark:bg-[#0A0A0A]"
                    />
                    <button
                      type="button"
                      aria-label={showNew ? 'Hide new password' : 'Show new password'}
                      onClick={() => setShowNew((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                    >
                      {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </label>

                {/* Strength Bar & Checklist */}
                {newPwd && (
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#0A0A0A]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Password strength</span>
                      <span
                        className={`font-semibold ${
                          pwdStrength >= 3
                            ? 'text-[#007BA7] dark:text-[#00A8E8]'
                            : 'text-[#FF4D8D]'
                        }`}
                      >
                        {pwdLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((bar) => (
                        <div
                          key={bar}
                          className={`h-1.5 rounded-full transition-colors ${
                            pwdStrength >= bar
                              ? pwdStrength >= 3
                                ? 'bg-[#007BA7]'
                                : 'bg-[#FF4D8D]'
                              : 'bg-slate-200 dark:bg-white/10'
                          }`}
                        />
                      ))}
                    </div>
                    <ul className="grid grid-cols-2 gap-1 text-[11px] text-slate-500">
                      {[
                        { ok: pwdChecks.length, text: 'At least 8 characters' },
                        { ok: pwdChecks.upper, text: 'Uppercase letter' },
                        { ok: pwdChecks.number, text: 'At least one number' },
                        { ok: pwdChecks.symbol, text: 'Special symbol' },
                      ].map((item) => (
                        <li
                          key={item.text}
                          className={`flex items-center gap-1.5 ${
                            item.ok ? 'text-[#007BA7] dark:text-[#00A8E8]' : ''
                          }`}
                        >
                          <Check className={`h-3 w-3 ${item.ok ? 'opacity-100' : 'opacity-25'}`} />
                          {item.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Confirm New Password
                  </span>
                  <input
                    type="password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#007BA7] dark:border-white/15 dark:bg-[#0A0A0A]"
                  />
                </label>

                <button type="submit" className="btn-midnight-cerulean px-5 py-2 text-xs">
                  <Lock className="h-3.5 w-3.5 text-[#FF4D8D]" />
                  Update Password
                </button>
              </form>

              {/* 2FA */}
              <div className="border-t border-slate-200 pt-5 dark:border-white/10">
                <ToggleSwitch
                  checked={twoFactorDemo}
                  onChange={(next) => {
                    setTwoFactorDemo(next);
                    persistAll({ ...saved, twoFactorDemo: next });
                    toast.info(
                      next
                        ? '2FA demonstration enabled (no real authenticator connected).'
                        : '2FA demonstration disabled.'
                    );
                  }}
                  label="Two-Factor Authentication (Demo)"
                  description="Adds an extra verification step on sign-in. UI demonstration only — no real OTP service is active."
                />
              </div>

              {/* Active Sessions */}
              <div className="border-t border-slate-200 pt-6 space-y-4 dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold">Active Sessions (Sample Data)</h3>
                    <p className="text-xs text-slate-500">
                      Illustrative device sign-in records for preview.
                    </p>
                  </div>
                  {sessions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setConfirmSignOutOthers(true)}
                      className="btn-secondary-clean px-3.5 py-1.5 text-xs text-[#FF4D8D]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Logout all other devices
                    </button>
                  )}
                </div>

                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {sessions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#007BA7]/10 text-[#007BA7] dark:text-[#00A8E8]">
                          {s.device.includes('Phone') ? (
                            <Smartphone className="h-4 w-4" />
                          ) : (
                            <Monitor className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{s.device}</p>
                          <p className="text-xs text-slate-500">
                            {s.location} · {s.lastActive}
                          </p>
                        </div>
                      </div>
                      {s.current && (
                        <span className="rounded-full bg-[#007BA7]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#007BA7] dark:text-[#00A8E8]">
                          This device
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* C. NOTIFICATIONS */}
          {activeSection === 'notifications' && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4 dark:border-white/10">
                <h2 className="font-display text-xl font-bold">Notification Preferences</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose which alerts and delivery channels you prefer.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white px-4 divide-y divide-slate-200 dark:border-white/10 dark:bg-[#0A0A0A] dark:divide-white/10">
                <ToggleSwitch
                  checked={draftNotifs.emailEnabled}
                  onChange={(v) => setDraftNotifs((p) => ({ ...p, emailEnabled: v }))}
                  label="Email Notifications"
                  description="Receive summaries and important alerts by email."
                />
                <ToggleSwitch
                  checked={draftNotifs.inAppEnabled}
                  onChange={(v) => setDraftNotifs((p) => ({ ...p, inAppEnabled: v }))}
                  label="In-App Notifications"
                  description="Show badges and updates in the top notification bell."
                />
              </div>

              <div className="divide-y divide-slate-200 dark:divide-white/10">
                {(
                  [
                    ['academicReminders', 'Academic reminders & assignment deadlines'],
                    ['studyPlanReminders', 'Study plan reminders'],
                    ['skillRecommendations', 'Skill development recommendations'],
                    ['internshipOpportunities', 'Internship & job opportunities'],
                    ['applicationUpdates', 'Application status updates'],
                    ['teamConnectionRequests', 'Team Builder connection requests'],
                    ['teamInvitations', 'Team invitations & project updates'],
                    ['campusAnnouncements', 'Campus announcements & events'],
                    ['productUpdates', 'Product updates & announcements'],
                  ] as const
                ).map(([key, label]) => (
                  <ToggleSwitch
                    key={key}
                    checked={draftNotifs[key]}
                    onChange={(v) => setDraftNotifs((p) => ({ ...p, [key]: v }))}
                    label={label}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    persistAll({ ...saved, notifications: draftNotifs });
                    toast.success('Notification preferences saved.');
                  }}
                  className="btn-midnight-cerulean px-5 py-2 text-xs"
                >
                  <Save className="h-3.5 w-3.5 text-[#FF4D8D]" />
                  Save Preferences
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftNotifs(DEFAULT_NOTIFICATIONS);
                    persistAll({ ...saved, notifications: DEFAULT_NOTIFICATIONS });
                    toast.info('Notifications reset to defaults.');
                  }}
                  className="btn-secondary-clean px-4 py-2 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset to Default
                </button>
              </div>
            </div>
          )}

          {/* D. APPEARANCE */}
          {activeSection === 'appearance' && (
            <div className="space-y-8">
              <div className="border-b border-slate-200 pb-4 dark:border-white/10">
                <h2 className="font-display text-xl font-bold">Appearance</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Personalize theme, accent color, font size, and layout density.
                </p>
              </div>

              {/* Theme */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Theme</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      { id: 'light', label: 'Light', icon: Sun },
                      { id: 'dark', label: 'Dark', icon: Moon },
                      { id: 'system', label: 'System Default', icon: Monitor },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = appearance.theme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleThemeSelect(opt.id)}
                        className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
                          active
                            ? 'border-[#007BA7] bg-[#111D26] text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-[#007BA7]/60 dark:border-white/15 dark:bg-[#0A0A0A] dark:text-slate-300'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-[#FF4D8D]' : 'text-[#007BA7] dark:text-[#00A8E8]'}`}
                        />
                        <span className="text-sm font-medium">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Accent Color (MentoAI Palette)</h3>
                <div className="flex flex-wrap gap-3">
                  {(
                    [
                      { hex: '#007BA7', name: 'Cerulean Blue' },
                      { hex: '#00A8E8', name: 'Bright Cerulean' },
                      { hex: '#FF4D8D', name: 'Neon Rose' },
                    ] as const
                  ).map((c) => {
                    const active = appearance.accent === c.hex;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => {
                          const next = { ...appearance, accent: c.hex };
                          setAppearance(next);
                          persistAll({ ...saved, appearance: next });
                          toast.success(`Accent preference saved: ${c.name}.`);
                        }}
                        className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[var(--mento-accent)] bg-[#111D26] text-white'
                            : 'border-slate-300 bg-white text-slate-700 dark:border-white/15 dark:bg-[#0A0A0A] dark:text-slate-300'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Size & Density */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold">Font Size</h3>
                  <div className="flex gap-2">
                    {(['small', 'medium', 'large'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          const next = { ...appearance, fontSize: sz };
                          setAppearance(next);
                          persistAll({ ...saved, appearance: next });
                          toast.success(`Font size set to ${sz}.`);
                        }}
                        className={`flex-1 rounded-full border py-2 text-xs font-semibold capitalize transition-colors ${
                          appearance.fontSize === sz
                            ? 'border-[#007BA7] bg-[#111D26] text-white'
                            : 'border-slate-300 bg-white text-slate-700 dark:border-white/15 dark:bg-[#0A0A0A] dark:text-slate-300'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold">Layout Density</h3>
                  <div className="flex gap-2">
                    {(['compact', 'comfortable'] as const).map((den) => (
                      <button
                        key={den}
                        type="button"
                        onClick={() => {
                          const next = { ...appearance, density: den };
                          setAppearance(next);
                          persistAll({ ...saved, appearance: next });
                          toast.success(`Layout density set to ${den}.`);
                        }}
                        className={`flex-1 rounded-full border py-2 text-xs font-semibold capitalize transition-colors ${
                          appearance.density === den
                            ? 'border-[#007BA7] bg-[#111D26] text-white'
                            : 'border-slate-300 bg-white text-slate-700 dark:border-white/15 dark:bg-[#0A0A0A] dark:text-slate-300'
                        }`}
                      >
                        {den}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* E. PRIVACY & PROFILE VISIBILITY */}
          {activeSection === 'privacy' && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4 dark:border-white/10">
                <h2 className="font-display text-xl font-bold">Privacy & Profile Visibility</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Control what other students can see. Private contact details are never exposed in
                  public profile previews.
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold">Profile Visibility</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'public', title: 'Public', desc: 'Visible to anyone with your link' },
                      { id: 'college', title: 'College Students Only', desc: 'Visible inside your campus' },
                      { id: 'private', title: 'Private', desc: 'Visible only to you' },
                    ] as const
                  ).map((opt) => {
                    const active = privacy.visibility === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          const next = { ...privacy, visibility: opt.id };
                          setPrivacy(next);
                          persistAll({ ...saved, privacy: next });
                          toast.success(`Profile visibility set to ${opt.title}.`);
                        }}
                        className={`rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-[#007BA7] bg-[#111D26] text-white'
                            : 'border-slate-300 bg-white dark:border-white/15 dark:bg-[#0A0A0A]'
                        }`}
                      >
                        <p className="text-xs font-semibold">{opt.title}</p>
                        <p className={`text-[11px] mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-white/10">
                {(
                  [
                    ['showSkills', 'Show skills on public profile', 'Displays your verified and self-reported skills.'],
                    ['showProjects', 'Show projects', 'Includes your completed projects and repository links.'],
                    ['showEducation', 'Show education details', 'Displays college, branch, and graduation year.'],
                    ['allowConnections', 'Allow connection requests', 'Lets peers send opt-in requests to connect.'],
                    ['teamBuilderDiscovery', 'Allow discovery in Team Builder', 'Lets project creators find your skill preview.'],
                    ['shareSkillPassport', 'Allow Skill Passport sharing', 'Enables shareable preview link for recruiters/peers.'],
                  ] as const
                ).map(([key, label, desc]) => (
                  <ToggleSwitch
                    key={key}
                    checked={privacy[key]}
                    onChange={(v) => {
                      const next = { ...privacy, [key]: v };
                      setPrivacy(next);
                      persistAll({ ...saved, privacy: next });
                    }}
                    label={label}
                    description={desc}
                  />
                ))}
              </div>
            </div>
          )}

          {/* F. CONNECTED ACCOUNTS */}
          {activeSection === 'connections' && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4 dark:border-white/10">
                <h2 className="font-display text-xl font-bold">Connected Accounts</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Demonstration toggles only — no live OAuth integration is currently active.
                </p>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-white/10">
                {(
                  [
                    {
                      key: 'google' as const,
                      name: 'Google Account',
                      desc: 'Used for quick sign-in and optional calendar reminder sync (demo).',
                    },
                    {
                      key: 'github' as const,
                      name: 'GitHub Account',
                      desc: 'Used to link repositories as supporting evidence in your Skill Passport (demo).',
                    },
                  ] as const
                ).map((acct) => {
                  const isConn = connections[acct.key];
                  return (
                    <div
                      key={acct.key}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-base font-bold">{acct.name}</h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              isConn
                                ? 'bg-[#007BA7]/15 text-[#007BA7] dark:text-[#00A8E8]'
                                : 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                            }`}
                          >
                            {isConn ? 'Connected (Demo)' : 'Not connected'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{acct.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...connections, [acct.key]: !isConn };
                          setConnections(next);
                          persistAll({ ...saved, connections: next });
                          toast.info(
                            !isConn
                              ? `${acct.name} marked connected (UI demo).`
                              : `${acct.name} disconnected (UI demo).`
                          );
                        }}
                        className={
                          isConn
                            ? 'btn-secondary-clean px-4 py-1.5 text-xs text-[#FF4D8D]'
                            : 'btn-midnight-cerulean px-4 py-1.5 text-xs'
                        }
                      >
                        {isConn ? 'Disconnect' : 'Connect (Demo)'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* G. DATA & ACCOUNT MANAGEMENT */}
          {activeSection === 'data' && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4 dark:border-white/10">
                <h2 className="font-display text-xl font-bold">Data & Account Management</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Export your local settings, inspect sample activity, or manage your account.
                </p>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-white/10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-sm font-semibold">Download My Data</p>
                    <p className="text-xs text-slate-500">
                      Exports your local MentoAI settings and profile preferences as a JSON file.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadData}
                    className="btn-midnight-cerulean px-4 py-2 text-xs shrink-0"
                  >
                    <Download className="h-3.5 w-3.5 text-[#FF4D8D]" />
                    Download JSON
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-sm font-semibold">View Account Activity</p>
                    <p className="text-xs text-slate-500">
                      See recent illustrative account and workspace events.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivityModalOpen(true)}
                    className="btn-secondary-clean px-4 py-2 text-xs shrink-0"
                  >
                    <History className="h-3.5 w-3.5 text-[#007BA7] dark:text-[#00A8E8]" />
                    View Activity
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-sm font-semibold">Clear Local Preferences</p>
                    <p className="text-xs text-slate-500">
                      Resets locally stored settings back to MentoAI defaults.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setClearPrefsOpen(true)}
                    className="btn-secondary-clean px-4 py-2 text-xs shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear Preferences
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5">
                  <div>
                    <p className="text-sm font-semibold text-[#FF4D8D]">Delete Account</p>
                    <p className="text-xs text-slate-500">
                      Permanent action in production. No real backend account will be deleted in
                      this UI demonstration.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#FF4D8D]/50 bg-[#FF4D8D]/10 px-4 py-2 text-xs font-semibold text-[#FF4D8D] transition-colors hover:bg-[#FF4D8D] hover:text-white shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Confirmation: Sign Out Other Devices */}
      {confirmSignOutOthers && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl dark:border-white/15 dark:bg-[#111111]">
            <h3 className="font-display text-lg font-bold">Logout other devices?</h3>
            <p className="text-xs text-slate-500">
              This will end all sample sessions except your current browser session.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmSignOutOthers(false)}
                className="btn-secondary-clean px-4 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessions((prev) => prev.filter((s) => s.current));
                  setConfirmSignOutOthers(false);
                  toast.success('Other sample sessions cleared.');
                }}
                className="btn-midnight-cerulean px-4 py-1.5 text-xs"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: View Account Activity */}
      {activityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl dark:border-white/15 dark:bg-[#111111]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Account Activity (Sample)</h3>
              <button
                type="button"
                onClick={() => setActivityModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="divide-y divide-slate-200 dark:divide-white/10">
              {SAMPLE_ACTIVITY.map((ev) => (
                <li key={ev.id} className="py-3 space-y-0.5">
                  <p className="text-sm font-medium">{ev.action}</p>
                  <p className="text-xs text-slate-500">{ev.time}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Modal: Clear Local Preferences */}
      {clearPrefsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl dark:border-white/15 dark:bg-[#111111]">
            <h3 className="font-display text-lg font-bold">Clear local preferences?</h3>
            <p className="text-xs text-slate-500">
              All locally saved settings will reset to defaults.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setClearPrefsOpen(false)}
                className="btn-secondary-clean px-4 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(STORAGE_KEY);
                  const reset: StoredSettings = {
                    account: initialAccount,
                    notifications: DEFAULT_NOTIFICATIONS,
                    appearance: DEFAULT_APPEARANCE,
                    privacy: DEFAULT_PRIVACY,
                    connections: { google: false, github: false },
                    twoFactorDemo: false,
                  };
                  setSaved(reset);
                  setDraftAccount(reset.account);
                  setDraftNotifs(reset.notifications);
                  setAppearance(reset.appearance);
                  setPrivacy(reset.privacy);
                  setConnections(reset.connections);
                  setTwoFactorDemo(false);
                  setClearPrefsOpen(false);
                  toast.success('Local preferences cleared.');
                }}
                className="btn-midnight-cerulean px-4 py-1.5 text-xs"
              >
                Clear Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Delete Account */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#FF4D8D]/40 bg-white p-6 space-y-4 shadow-2xl dark:bg-[#111111]">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-[#FF4D8D] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-[#FF4D8D]">
                  Delete Account (Permanent)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  In a live backend environment, deleting your account permanently removes your
                  profile, Skill Passport, and saved matches. In this UI demonstration, no real
                  account is deleted. Type <strong>DELETE</strong> to confirm.
                </p>
              </div>
            </div>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE to confirm"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#FF4D8D] dark:border-white/15 dark:bg-[#0A0A0A]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteModalOpen(false);
                  setDeleteConfirmText('');
                }}
                className="btn-secondary-clean px-4 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmText !== 'DELETE'}
                onClick={() => {
                  setDeleteModalOpen(false);
                  setDeleteConfirmText('');
                  toast.info(
                    'Account deletion simulated (UI demonstration only — no real account deleted).'
                  );
                }}
                className="rounded-full bg-[#FF4D8D] px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
