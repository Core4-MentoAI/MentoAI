import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ChevronDown,
  HelpCircle,
  Mail,
  MessageSquare,
  Send,
} from 'lucide-react';
import { SkillBridgeLogo } from '../components/SkillBridgeLogo';

const FAQS = [
  {
    q: 'Is my data stored on an external server in this version?',
    a: 'Yes. Account, profile, skills, evidence records, goals, matches, teams, and uploaded documents are stored by the CareerBridge backend. Theme and notification preferences remain local to this browser. This page’s contact form is a demonstration and does not send messages.',
  },
  {
    q: 'Does uploading a certificate automatically verify it?',
    a: 'No. Uploaded certificates are shown as "Evidence attached". "Independently verified" is reserved for confirmation by a trusted institution or issuer.',
  },
  {
    q: 'Are internship compatibility percentages a guarantee of selection?',
    a: 'No. Backend scores are deterministic comparisons of listed skills and evidence with stored opportunity requirements. Some listings may be historical; a score is not a selection probability.',
  },
  {
    q: 'How do Team Builder invitations protect my privacy?',
    a: 'Only students who opt in to discovery appear in recommendations. TeamSync shows a student ID and complementary skill names. An owner invitation does not add a member until that student accepts it.',
  },
];

export const ContactSupportPage: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Question');
  const [message, setMessage] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setSubmitted(true);
    toast.success('Support message recorded (frontend demonstration).');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-[#E9EFF5] text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-300/70 bg-[#F3F6FA]/90 backdrop-blur-md dark:border-white/10 dark:bg-[#0A0A0A]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <button type="button" onClick={() => navigate('/')} aria-label="MentoAI Home">
            <SkillBridgeLogo compact={false} />
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary-clean px-4 py-1.5 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Go Back
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-8 space-y-12">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Contact & Student Support
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Have a question about MentoAI? Send us a message or browse common student questions
            below. (Frontend UI demonstration — messages are not sent to a live server.)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 items-start">
          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-300/70 bg-[#F8FAFC] p-6 sm:p-8 space-y-5 dark:border-white/10 dark:bg-[#111111]"
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#FF4D8D]" />
              <h2 className="font-display text-lg font-bold">Send a Message</h2>
            </div>

            {submitted && (
              <div className="rounded-xl border border-[#007BA7]/40 bg-[#007BA7]/10 p-3.5 text-xs text-[#007BA7] dark:text-[#00A8E8]">
                Thank you! Your message has been validated and recorded locally for this demo.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Full Name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#007BA7] dark:border-white/15 dark:bg-[#0A0A0A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Email Address
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#007BA7] dark:border-white/15 dark:bg-[#0A0A0A]"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Topic</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#007BA7] dark:border-white/15 dark:bg-[#0A0A0A]"
              >
                <option>General Question</option>
                <option>AI Academic Companion</option>
                <option>Skill Passport</option>
                <option>Internship Matching</option>
                <option>Team Builder</option>
                <option>Bug Report / Feedback</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Message
              </span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#007BA7] dark:border-white/15 dark:bg-[#0A0A0A]"
              />
            </label>

            <button type="submit" className="btn-midnight-cerulean px-6 py-2.5 text-sm">
              <Send className="h-4 w-4 text-[#FF4D8D]" />
              Send Support Request
            </button>
          </form>

          {/* FAQ & Support Info */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-300/70 bg-[#F8FAFC] p-6 space-y-3 dark:border-white/10 dark:bg-[#111111]">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#007BA7] dark:text-[#00A8E8]" />
                <h2 className="font-display text-lg font-bold">Support Channels</h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Email (Demo): <strong className="text-slate-900 dark:text-white">support@mentoai.demo</strong>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Student Help Hours: Monday – Friday, 9:00 AM – 6:00 PM IST
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-[#007BA7] dark:text-[#00A8E8]" />
                <h2 className="font-display text-lg font-bold">Frequently Asked Questions</h2>
              </div>
              <div className="divide-y divide-slate-300/70 rounded-2xl border border-slate-300/70 bg-[#F8FAFC] dark:divide-white/10 dark:border-white/10 dark:bg-[#111111]">
                {FAQS.map((faq, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={faq.q} className="p-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : idx)}
                        className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#007BA7] transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
