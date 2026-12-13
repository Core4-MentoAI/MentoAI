import React, { useMemo, useState } from 'react';
import { Bell, Building2, Calendar, Mic, Search, Send, Users, X } from 'lucide-react';
import {
  CAMPUS_CLUBS,
  CAMPUS_EVENTS,
  CAMPUS_FACILITIES,
  CAMPUS_NOTICES,
  CAMPUS_SUGGESTED_QUESTIONS,
  CampusNotice,
  ChatMsg,
  STUDENT_SERVICES,
} from '../../data/academicCompanionMock';

interface CampusCompanionTabProps {
  onOpenVoice: () => void;
}

type CampusCat = 'facilities' | 'services' | 'clubs' | 'events';

export const CampusCompanionTab: React.FC<CampusCompanionTabProps> = ({ onOpenVoice }) => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'cm-0',
      role: 'assistant',
      content:
        'Hi! Ask about campus facilities, clubs, events, or student services. All answers here use illustrative sample information—always verify official details on your college portal.',
      sourceLabel: 'Illustrative Campus Companion Demo',
      timestamp: 'Now',
    },
  ]);
  const [input, setInput] = useState('');
  const [activeCat, setActiveCat] = useState<CampusCat>('facilities');

  // Notices filters
  const [noticeQuery, setNoticeQuery] = useState('');
  const [noticeCat, setNoticeCat] = useState('All');
  const [viewingNotice, setViewingNotice] = useState<CampusNotice | null>(null);

  const filteredNotices = useMemo(
    () =>
      CAMPUS_NOTICES.filter((n) => {
        const matchQ =
          !noticeQuery.trim() ||
          n.title.toLowerCase().includes(noticeQuery.trim().toLowerCase()) ||
          n.body.toLowerCase().includes(noticeQuery.trim().toLowerCase());
        const matchCat = noticeCat === 'All' || n.category === noticeCat;
        return matchQ && matchCat;
      }),
    [noticeQuery, noticeCat]
  );

  const handleAsk = (text?: string) => {
    const q = (text ?? input).trim();
    if (!q) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const lower = q.toLowerCase();

    let reply =
      "I couldn't find verified information about this. Please check your college's official website or contact the relevant department.";
    let source = 'No Verified Official Record';

    if (lower.includes('library')) {
      reply =
        'Illustrative sample info: The Central Library supports reading halls, study cubicles, and book borrowing. Please confirm exact opening hours and membership steps on your official college portal.';
      source = 'Illustrative Facility Guide';
    } else if (lower.includes('club')) {
      reply =
        'Illustrative sample info: Explore the IEEE Student Branch, Coding Club, Cultural Society, and E-Cell under the Clubs & Communities tab below.';
      source = 'Illustrative Clubs Directory';
    } else if (lower.includes('event')) {
      reply =
        'Sample upcoming events include the React & FastAPI Workshop (Dec 18) and the Winter Mini-Hackathon (Dec 22). Always verify official dates with the organizing department.';
      source = 'Illustrative Events Feed';
    } else if (lower.includes('placement') || lower.includes('scholarship') || lower.includes('exam')) {
      reply =
        'Illustrative sample info: Check the Student Services section and Notices & Announcements below, and confirm all official deadlines or documents with your institute office.';
      source = 'Illustrative Student Services';
    }

    setMessages((prev) => [
      ...prev,
      { id: `cu-${Date.now()}`, role: 'user', content: q, timestamp: now },
      {
        id: `ca-${Date.now() + 1}`,
        role: 'assistant',
        content: reply,
        sourceLabel: source,
        timestamp: now,
      },
    ]);
    if (!text) setInput('');
  };

  return (
    <div className="space-y-8">
      {/* A. Campus Question Assistant */}
      <section className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111111] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10">
          <h3 className="font-display text-base font-bold">Campus Question Assistant</h3>
          <p className="text-[11px] text-slate-500">
            Sample campus information only — never treated as official college policy.
          </p>
        </div>

        <div className="h-56 overflow-y-auto p-4 space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs space-y-1 ${
                  m.role === 'user'
                    ? 'bg-[#007BA7] text-white'
                    : 'bg-slate-100 text-slate-800 dark:bg-white/5 dark:text-slate-200'
                }`}
              >
                <p className="leading-relaxed">{m.content}</p>
                {m.sourceLabel && <p className="text-[10px] opacity-75 italic">{m.sourceLabel}</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {CAMPUS_SUGGESTED_QUESTIONS.slice(0, 5).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleAsk(q)}
                className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] text-slate-600 hover:border-[#007BA7] dark:border-white/15 dark:text-slate-300"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a campus question..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-white/15 dark:bg-white/5"
            />
            <button
              type="button"
              onClick={onOpenVoice}
              aria-label="Open Voice Assistant"
              className="rounded-xl border border-slate-200 p-2.5 text-[#FF4D8D] hover:bg-[#FF4D8D]/10 dark:border-white/15"
            >
              <Mic className="h-4 w-4" />
            </button>
            <button type="submit" className="btn-midnight-cerulean px-4 py-2 text-xs">
              <Send className="h-3.5 w-3.5 text-[#FF4D8D]" /> Ask
            </button>
          </form>
        </div>
      </section>

      {/* B. Campus Information Categories */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'facilities', label: 'Campus Facilities', icon: Building2 },
              { id: 'services', label: 'Student Services', icon: Bell },
              { id: 'clubs', label: 'Clubs & Communities', icon: Users },
              { id: 'events', label: 'Campus Events', icon: Calendar },
            ] as const
          ).map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border ${
                  activeCat === cat.id
                    ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                    : 'border-slate-200 text-slate-600 dark:border-white/15 dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-slate-200 dark:divide-white/10">
          {activeCat === 'facilities' &&
            CAMPUS_FACILITIES.map((f) => (
              <div key={f.name} className="py-3 text-xs space-y-0.5">
                <p className="font-display text-sm font-bold">{f.name}</p>
                <p className="text-slate-500 dark:text-slate-400">{f.info}</p>
              </div>
            ))}

          {activeCat === 'services' &&
            STUDENT_SERVICES.map((s) => (
              <div key={s.name} className="py-3 text-xs space-y-0.5">
                <p className="font-display text-sm font-bold">{s.name}</p>
                <p className="text-slate-500 dark:text-slate-400">{s.info}</p>
              </div>
            ))}

          {activeCat === 'clubs' &&
            CAMPUS_CLUBS.map((c) => (
              <div key={c.name} className="py-3 text-xs space-y-0.5">
                <p className="font-display text-sm font-bold">
                  {c.name}{' '}
                  <span className="text-[11px] font-medium text-[#007BA7]">· {c.category}</span>
                </p>
                <p className="text-slate-500 dark:text-slate-400">{c.info}</p>
              </div>
            ))}

          {activeCat === 'events' &&
            CAMPUS_EVENTS.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3.5 text-xs"
              >
                <div className="space-y-0.5">
                  <p className="font-display text-sm font-bold">{ev.title}</p>
                  <p className="text-slate-500">
                    {ev.dateTime} · {ev.location} · By {ev.organizer}
                  </p>
                </div>
                <span className="rounded-full bg-[#FF4D8D]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#FF4D8D] self-start sm:self-center">
                  Deadline: {ev.deadline}
                </span>
              </div>
            ))}
        </div>
      </section>

      {/* C. Notices & Announcements */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold">Notices &amp; Announcements</h3>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={noticeQuery}
                onChange={(e) => setNoticeQuery(e.target.value)}
                placeholder="Search notices..."
                className="rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>
            <select
              value={noticeCat}
              onChange={(e) => setNoticeCat(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-[#111111]"
            >
              <option value="All">Category: All</option>
              <option value="Examination">Examination</option>
              <option value="Placement">Placement</option>
              <option value="Scholarship">Scholarship</option>
            </select>
          </div>
        </div>

        {filteredNotices.length === 0 ? (
          <p className="text-xs text-slate-500">No announcements match your search.</p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {filteredNotices.map((n) => (
              <div
                key={n.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-bold">{n.title}</span>
                    {n.important && (
                      <span className="rounded-full bg-[#FF4D8D]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FF4D8D]">
                        Important
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {n.source} · Published {n.publishedDate} · Updated {n.lastUpdated}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingNotice(n)}
                  className="text-xs font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8] shrink-0"
                >
                  View Notice
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {viewingNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-white/15 dark:bg-[#0A0A0A]">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-display text-base font-bold">{viewingNotice.title}</h4>
              <button type="button" onClick={() => setViewingNotice(null)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {viewingNotice.body}
            </p>
            <p className="text-[11px] text-slate-400">
              Source: {viewingNotice.source} · Updated {viewingNotice.lastUpdated}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setViewingNotice(null)}
                className="btn-midnight-cerulean px-4 py-1.5 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
