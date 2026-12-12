import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowDownUp,
  ArrowRight,
  Bell,
  BellOff,
  BookOpen,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CheckCheck,
  GraduationCap,
  Inbox,
  MailOpen,
  MoreVertical,
  Search,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_NOTIFICATIONS,
  NotificationCategory,
  NotificationItem,
} from '../data/notificationsMock';

type FilterTab = 'All' | 'Unread' | NotificationCategory;

const STORAGE_KEY = 'mentoai_notifications_v1';

const CATEGORY_TABS: FilterTab[] = [
  'All',
  'Unread',
  'Academic',
  'Career & Internships',
  'Skills & Learning',
  'Team Builder',
  'Campus Updates',
];

function getCategoryIcon(cat: NotificationCategory) {
  switch (cat) {
    case 'Academic':
      return BookOpen;
    case 'Career & Internships':
      return BriefcaseBusiness;
    case 'Skills & Learning':
      return GraduationCap;
    case 'Team Builder':
      return Users;
    case 'Campus Updates':
      return Building2;
  }
}

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();

  const [items, setItems] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as NotificationItem[];
    } catch {}
    return INITIAL_NOTIFICATIONS;
  });

  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selected, setSelected] = useState<NotificationItem | null>(null);
  const [clearModalOpen, setClearModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  // Close three-dot menu on outside click
  useEffect(() => {
    const close = () => setOpenMenuId(null);
    if (openMenuId) {
      window.addEventListener('click', close);
      return () => window.removeEventListener('click', close);
    }
  }, [openMenuId]);

  const unreadCount = useMemo(() => items.filter((n) => !n.read).length, [items]);
  const importantCount = useMemo(() => items.filter((n) => n.important).length, [items]);

  const countForTab = (tab: FilterTab) => {
    if (tab === 'All') return items.length;
    if (tab === 'Unread') return unreadCount;
    return items.filter((n) => n.category === tab).length;
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((n) => {
      const matchTab =
        activeTab === 'All'
          ? true
          : activeTab === 'Unread'
            ? !n.read
            : n.category === activeTab;
      const matchQuery =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
    return [...list].sort((a, b) => {
      const diff = new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      return sortOrder === 'newest' ? diff : -diff;
    });
  }, [items, activeTab, search, sortOrder]);

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
    setSelected((prev) => (prev && prev.id === id ? { ...prev, read: !prev.read } : prev));
  };

  const markRead = (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const toggleSave = (id: string) => {
    let nextSaved = false;
    setItems((prev) =>
      prev.map((n) => {
        if (n.id === id) {
          nextSaved = !n.saved;
          return { ...n, saved: nextSaved };
        }
        return n;
      })
    );
    setSelected((prev) => (prev && prev.id === id ? { ...prev, saved: nextSaved } : prev));
    toast.success(nextSaved ? 'Notification saved.' : 'Removed from saved.');
  };

  const deleteOne = (id: string) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
    if (selected?.id === id) setSelected(null);
    toast.success('Notification deleted.');
  };

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success('All notifications marked as read.');
  };

  const openDetail = (item: NotificationItem) => {
    markRead(item.id);
    setSelected({ ...item, read: true });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-300/70 pb-5 dark:border-white/10">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0A0A] dark:text-white">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-[#FF4D8D] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Stay updated with everything happening in your learning and career journey.
            <span className="ml-1.5 text-xs text-slate-500">(Illustrative sample data)</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={markAllRead}
            className="btn-midnight-cerulean px-4 py-2 text-xs"
          >
            <CheckCheck className="h-3.5 w-3.5 text-[#FF4D8D]" />
            Mark all as read
          </button>
          <button
            type="button"
            onClick={() => navigate('/settings')}
            aria-label="Notification settings"
            title="Notification settings"
            className="btn-secondary-clean px-3.5 py-2 text-xs"
          >
            <Settings className="h-3.5 w-3.5 text-[#007BA7] dark:text-[#00A8E8]" />
            Settings
          </button>
        </div>
      </div>

      {/* Minimal Horizontal Summary Metrics */}
      <div className="grid grid-cols-3 divide-x divide-slate-300/70 dark:divide-white/10 border-b border-slate-300/70 dark:border-white/10 pb-5">
        <div className="pr-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Notifications
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-[#0A0A0A] dark:text-white">
            {items.length}
          </p>
        </div>
        <div className="px-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Unread</p>
          <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-[#007BA7] dark:text-[#00A8E8]">
            {unreadCount}
          </p>
        </div>
        <div className="pl-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Important</p>
          <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-[#FF4D8D]">
            {importantCount}
          </p>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Notification categories"
        className="flex flex-wrap gap-2"
      >
        {CATEGORY_TABS.map((tab) => {
          const active = activeTab === tab;
          const count = countForTab(tab);
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'bg-[#111D26] text-white border border-[#007BA7] shadow-[0_0_12px_rgba(0,123,167,0.18)]'
                  : 'border border-slate-300/80 bg-transparent text-slate-700 hover:border-[#007BA7]/60 dark:border-white/10 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                  active
                    ? 'bg-[#007BA7]/40 text-white'
                    : 'bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search, Sort & Clear All Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications by title or description..."
            className="w-full rounded-full border border-slate-300 bg-[#F8FAFC] py-2 pl-10 pr-4 text-sm text-[#0A0A0A] outline-none focus:border-[#007BA7] dark:border-white/15 dark:bg-[#111111] dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <button
            type="button"
            onClick={() => setSortOrder((s) => (s === 'newest' ? 'oldest' : 'newest'))}
            className="btn-secondary-clean px-3.5 py-2 text-xs"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#007BA7] dark:text-[#00A8E8]" />
            {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
          </button>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setClearModalOpen(true)}
              className="btn-secondary-clean px-3.5 py-2 text-xs text-[#FF4D8D]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Notification List */}
      <motion.div
        key={activeTab + sortOrder}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="divide-y divide-slate-300/70 rounded-2xl border border-slate-300/70 bg-[#F8FAFC] dark:divide-white/10 dark:border-white/10 dark:bg-[#111111]"
      >
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#007BA7]/10 text-[#007BA7] dark:text-[#00A8E8]">
              {items.length === 0 ? (
                <BellOff className="h-6 w-6" />
              ) : search.trim() ? (
                <Search className="h-6 w-6" />
              ) : activeTab === 'Unread' ? (
                <MailOpen className="h-6 w-6" />
              ) : (
                <Inbox className="h-6 w-6" />
              )}
            </div>
            <div className="space-y-1">
              <p className="font-display text-base font-bold">
                {items.length === 0
                  ? 'No notifications available'
                  : search.trim()
                    ? 'No matching notifications found'
                    : activeTab === 'Unread'
                      ? 'You are all caught up!'
                      : `No notifications in ${activeTab}`}
              </p>
              <p className="text-xs text-slate-500 max-w-sm">
                {items.length === 0
                  ? 'Your notification inbox is empty. You can restore the illustrative sample feed below.'
                  : search.trim()
                    ? 'Try a different keyword or reset your search filter.'
                    : activeTab === 'Unread'
                      ? 'All notifications have been marked as read.'
                      : 'Switch back to All to view updates from other categories.'}
              </p>
            </div>
            {items.length === 0 ? (
              <button
                type="button"
                onClick={() => {
                  setItems(INITIAL_NOTIFICATIONS);
                  toast.success('Restored sample notifications.');
                }}
                className="btn-midnight-cerulean px-4 py-2 text-xs"
              >
                <Bell className="h-3.5 w-3.5 text-[#FF4D8D]" />
                Restore Sample Feed
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveTab('All');
                }}
                className="btn-secondary-clean px-4 py-1.5 text-xs"
              >
                Show All Notifications
              </button>
            )}
          </div>
        ) : (
          filtered.map((item) => {
            const Icon = getCategoryIcon(item.category);
            return (
              <div
                key={item.id}
                onClick={() => openDetail(item)}
                className={`group relative flex items-start gap-4 p-4 sm:p-5 cursor-pointer transition-colors ${
                  item.read
                    ? 'hover:bg-slate-100/80 dark:hover:bg-white/[0.025]'
                    : 'bg-[#007BA7]/[0.06] hover:bg-[#007BA7]/[0.1] dark:bg-[#007BA7]/[0.08] dark:hover:bg-[#007BA7]/[0.12]'
                }`}
              >
                {/* Unread dot + Icon */}
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#007BA7]/30 bg-white text-[#007BA7] dark:bg-[#0A0A0A] dark:text-[#00A8E8]">
                  <Icon className="h-4 w-4" />
                  {!item.read && (
                    <span
                      title="Unread"
                      className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#FF4D8D] dark:border-[#111111]"
                    />
                  )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`font-display text-sm sm:text-base ${
                        item.read ? 'font-semibold text-slate-800 dark:text-slate-200' : 'font-bold text-[#0A0A0A] dark:text-white'
                      }`}
                    >
                      {item.title}
                    </h3>
                    {item.important && (
                      <span className="rounded-full bg-[#FF4D8D]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FF4D8D]">
                        Important
                      </span>
                    )}
                    {item.saved && (
                      <Bookmark className="h-3.5 w-3.5 fill-[#007BA7] text-[#007BA7] dark:fill-[#00A8E8] dark:text-[#00A8E8]" />
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-slate-500">
                    <span className="font-medium text-[#007BA7] dark:text-[#00A8E8]">
                      {item.category}
                    </span>
                    <span>•</span>
                    <span>{item.dateLabel}</span>
                  </div>
                </div>

                {/* Three-Dot Action Menu */}
                <div
                  className="relative shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label={`Actions for ${item.title}`}
                    onClick={() =>
                      setOpenMenuId((cur) => (cur === item.id ? null : item.id))
                    }
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200/80 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>

                  {openMenuId === item.id && (
                    <div className="absolute right-0 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/15 dark:bg-[#0E0F12] z-30">
                      <button
                        type="button"
                        onClick={() => {
                          toggleRead(item.id);
                          setOpenMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                      >
                        <MailOpen className="h-3.5 w-3.5 text-[#007BA7] dark:text-[#00A8E8]" />
                        {item.read ? 'Mark as Unread' : 'Mark as Read'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          toggleSave(item.id);
                          setOpenMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                      >
                        <Bookmark className="h-3.5 w-3.5 text-[#007BA7] dark:text-[#00A8E8]" />
                        {item.saved ? 'Remove Saved' : 'Save Notification'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteOne(item.id);
                          setOpenMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#FF4D8D] hover:bg-[#FF4D8D]/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete Notification
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </motion.div>

      {/* Notification Detail Slide-Over / Modal */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm">
            <div
              className="flex-1 h-full"
              onClick={() => setSelected(null)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative h-full w-full max-w-md overflow-y-auto border-l border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0E0F12] flex flex-col justify-between gap-6"
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#007BA7]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#007BA7] dark:text-[#00A8E8]">
                      {selected.category}
                    </span>
                    {selected.important && (
                      <span className="rounded-full bg-[#FF4D8D]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF4D8D]">
                        Important
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Close detail panel"
                    onClick={() => setSelected(null)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-2xl font-bold text-[#0A0A0A] dark:text-white">
                    {selected.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selected.dateLabel} · Status:{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {selected.read ? 'Read' : 'Unread'}
                    </span>
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {selected.fullDescription}
                </p>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-slate-500">Related module:</span>{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {selected.relatedModule}
                  </strong>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const target = selected.actionRoute;
                    setSelected(null);
                    navigate(target);
                  }}
                  className="btn-midnight-cerulean w-full py-2.5 text-sm"
                >
                  {selected.actionLabel}
                  <ArrowRight className="h-4 w-4 text-[#FF4D8D]" />
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(selected.id)}
                    className="btn-secondary-clean flex-1 py-2 text-xs"
                  >
                    {selected.read ? 'Mark as Unread' : 'Mark as Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSave(selected.id)}
                    className="btn-secondary-clean flex-1 py-2 text-xs"
                  >
                    {selected.saved ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Clear All Confirmation Modal */}
      {clearModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl dark:border-white/15 dark:bg-[#111111]">
            <h3 className="font-display text-lg font-bold">Clear all notifications?</h3>
            <p className="text-xs text-slate-500">
              This removes all sample notifications from your list. You can restore them anytime.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setClearModalOpen(false)}
                className="btn-secondary-clean px-4 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setSelected(null);
                  setClearModalOpen(false);
                  toast.success('All notifications cleared.');
                }}
                className="rounded-full bg-[#FF4D8D] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
