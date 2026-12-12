import React, { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  BookOpen,
  Calendar,
  Copy,
  FileText,
  Layers,
  Lightbulb,
  Mic,
  Paperclip,
  Plus,
  RotateCw,
  Search,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ChatMsg,
  FlashcardItem,
  INITIAL_FLASHCARDS,
  INITIAL_STUDY_DOCS,
  INITIAL_STUDY_TASKS,
  SAMPLE_QUIZ_QUESTIONS,
  STUDY_SUGGESTED_QUESTIONS,
  StudyDocument,
  StudyTask,
} from '../../data/academicCompanionMock';

interface StudyAssistantTabProps {
  onOpenVoice: () => void;
}

type StudySubTab = 'library' | 'chat' | 'tools' | 'explainer' | 'planner';
type ToolMode = 'summarizer' | 'flashcards' | 'quiz' | 'exam';

export const StudyAssistantTab: React.FC<StudyAssistantTabProps> = ({ onOpenVoice }) => {
  const [subTab, setSubTab] = useState<StudySubTab>('library');

  // Material Library state
  const [docs, setDocs] = useState<StudyDocument[]>(INITIAL_STUDY_DOCS);
  const [docSearch, setDocSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [isDragging, setIsDragging] = useState(false);

  // Chat state
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'm-init',
      role: 'assistant',
      content:
        'Welcome to Study Assistant! Ask me about your uploaded sample documents or general academic concepts. (Frontend demo — no real AI model connected.)',
      sourceLabel: 'General Educational Explanation (Demo)',
      timestamp: 'Now',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [selectedDocName, setSelectedDocName] = useState(INITIAL_STUDY_DOCS[0].name);

  // Study Tools state
  const [toolMode, setToolMode] = useState<ToolMode>('summarizer');
  const [summaryLength, setSummaryLength] = useState<'Short' | 'Medium' | 'Detailed'>('Medium');
  const [summaryOutput, setSummaryOutput] = useState('');

  // Flashcards
  const [flashcards, setFlashcards] = useState<FlashcardItem[]>(INITIAL_FLASHCARDS);
  const [fcIdx, setFcIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz
  const [quizDifficulty, setQuizDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    'Beginner'
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Concept Explainer
  const [conceptInput, setConceptInput] = useState('Deadlock in Operating Systems');
  const [conceptLevel, setConceptLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    'Beginner'
  );
  const [conceptStyle, setConceptStyle] = useState<
    'Simple explanation' | 'Step-by-step' | 'Real-world example'
  >('Simple explanation');
  const [explained, setExplained] = useState(true);

  // Study Planner
  const [tasks, setTasks] = useState<StudyTask[]>(INITIAL_STUDY_TASKS);
  const [newTaskSubject, setNewTaskSubject] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('Today');
  const [newTaskDuration, setNewTaskDuration] = useState('30 min');

  const subjects = useMemo(() => ['All', ...new Set(docs.map((d) => d.subject))], [docs]);

  const filteredDocs = useMemo(
    () =>
      docs.filter((d) => {
        const matchQ =
          !docSearch.trim() ||
          d.name.toLowerCase().includes(docSearch.trim().toLowerCase()) ||
          d.subject.toLowerCase().includes(docSearch.trim().toLowerCase());
        const matchSub = subjectFilter === 'All' || d.subject === subjectFilter;
        return matchQ && matchSub;
      }),
    [docs, docSearch, subjectFilter]
  );

  const handleUploadFile = (file?: File) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase();
    const validType: StudyDocument['fileType'] =
      ext === 'DOCX' || ext === 'PPTX' || ext === 'TXT' ? ext : 'PDF';
    const newDoc: StudyDocument = {
      id: `doc-${Date.now()}`,
      name: file.name,
      subject: 'General Study',
      fileType: validType,
      uploadDate: 'Just now',
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      status: 'Ready (Demo)',
    };
    setDocs((prev) => [newDoc, ...prev]);
    toast.success(`Added "${file.name}" to your sample Material Library.`);
  };

  const handleSendChat = (text?: string) => {
    const content = (text ?? chatInput).trim();
    if (!content) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', content, timestamp: now };

    const isDocBased =
      content.toLowerCase().includes('uploaded') ||
      content.toLowerCase().includes('notes') ||
      content.toLowerCase().includes('summarize');

    const aiMsg: ChatMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      content: isDocBased
        ? `Sample summary based on ${selectedDocName}: Focus on core definitions, comparison tables, and common edge cases. (UI demonstration — no real document parsing performed.)`
        : `General sample explanation for "${content}": Break the concept into input, processing rule, and output, then test yourself with a small example.`,
      sourceLabel: isDocBased
        ? `Source: ${selectedDocName} (Illustrative Sample)`
        : 'General Educational Explanation (Demo)',
      timestamp: now,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    if (!text) setChatInput('');
  };

  const currentFlashcard = flashcards[fcIdx] ?? flashcards[0];
  const quizScore = useMemo(() => {
    let correct = 0;
    SAMPLE_QUIZ_QUESTIONS.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    });
    return correct;
  }, [quizAnswers]);

  const completedTasksCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'library', label: 'Material Library', icon: FileText },
            { id: 'chat', label: 'Study Chat', icon: BookOpen },
            { id: 'tools', label: 'Study Tools', icon: Layers },
            { id: 'explainer', label: 'Concept Explainer', icon: Lightbulb },
            { id: 'planner', label: 'Study Planner', icon: Calendar },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border transition-colors ${
                active
                  ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* A. MATERIAL LIBRARY — Interactive Knowledge Shelf */}
      {subTab === 'library' && (
        <div className="space-y-6">
          {/* Header + Dropzone */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 items-stretch">
            <div className="flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Study Material Library
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Organize your notes, ask targeted doubts, or jump straight into summaries (demo UI
                  — no real parsing performed).
                </p>
              </div>

              {/* Search + Subject Filter Pills */}
              <div className="space-y-3">
                <div className="relative max-w-lg">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={docSearch}
                    onChange={(e) => setDocSearch(e.target.value)}
                    placeholder="Search by file name or subject..."
                    className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors focus:border-[#007BA7] dark:border-white/15 dark:bg-[#111111] dark:text-white"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((sub) => {
                    const active = subjectFilter === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSubjectFilter(sub)}
                        className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#007BA7] text-white'
                            : 'border border-slate-200 bg-transparent text-slate-600 hover:border-[#007BA7]/60 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Drag-and-Drop Upload Zone */}
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleUploadFile(e.dataTransfer.files?.[0]);
              }}
              className={`group flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-[#FF4D8D] bg-[#FF4D8D]/10'
                  : 'border-slate-300 bg-slate-50/70 hover:border-[#007BA7] hover:bg-[#007BA7]/5 dark:border-white/15 dark:bg-[#111111] dark:hover:border-[#00A8E8]'
              }`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111D26] border border-[#007BA7]/60 text-[#FF4D8D] transition-transform group-hover:scale-105">
                <Upload className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Drop study file here or <span className="text-[#007BA7] dark:text-[#00A8E8]">browse</span>
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  PDF, DOCX, PPTX, TXT · Sample UI only
                </p>
              </div>
              <input
                type="file"
                accept=".pdf,.docx,.pptx,.txt"
                onChange={(e) => {
                  handleUploadFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="hidden"
              />
            </label>
          </div>

          {/* Results Summary Bar */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 text-xs sm:text-sm text-slate-500 dark:border-white/10">
            <span>
              Showing <strong className="text-slate-900 dark:text-white tabular-nums">{filteredDocs.length}</strong>{' '}
              of {docs.length} study materials
            </span>
            {(docSearch || subjectFilter !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setDocSearch('');
                  setSubjectFilter('All');
                }}
                className="font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Document Shelf Grid */}
          {filteredDocs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2 dark:border-white/15">
              <FileText className="h-7 w-7 mx-auto text-slate-400" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No matching study materials
              </p>
              <p className="text-xs text-slate-500">
                Try another search or drop a PDF, DOCX, PPTX, or TXT file above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDocs.map((doc) => {
                const isSelected = selectedDocName === doc.name;
                const accent =
                  doc.fileType === 'PDF'
                    ? 'border-l-[#FF4D8D] text-[#FF4D8D] bg-[#FF4D8D]/10'
                    : doc.fileType === 'DOCX'
                      ? 'border-l-[#007BA7] text-[#007BA7] dark:text-[#38BDF8] bg-[#007BA7]/15'
                      : doc.fileType === 'PPTX'
                        ? 'border-l-[#00A8E8] text-[#007BA7] dark:text-[#00A8E8] bg-[#00A8E8]/15'
                        : 'border-l-slate-400 text-slate-600 dark:text-slate-300 bg-slate-200/70 dark:bg-white/10';
                const spineColor = accent.split(' ')[0];
                const badgeColor = accent.split(' ').slice(1).join(' ');

                return (
                  <div
                    key={doc.id}
                    className={`group relative flex flex-col justify-between gap-4 rounded-2xl border border-l-4 ${spineColor} bg-white p-5 transition-all hover:border-[#007BA7]/60 hover:shadow-[0_6px_24px_rgba(0,123,167,0.08)] dark:bg-[#111111] ${
                      isSelected
                        ? 'border-[#007BA7]/70 dark:border-[#007BA7]/70'
                        : 'border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {/* Top row: File type badge + status + delete */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide ${badgeColor}`}
                        >
                          <FileText className="h-3 w-3" />
                          {doc.fileType}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#00A8E8]" />
                          {doc.status}
                        </span>
                      </div>
                      <button
                        type="button"
                        title={`Delete ${doc.name}`}
                        onClick={() => {
                          setDocs((prev) => prev.filter((d) => d.id !== doc.id));
                          toast.success(`Deleted "${doc.name}".`);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#FF4D8D]/10 hover:text-[#FF4D8D]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Title & Meta */}
                    <div className="space-y-1.5">
                      <h4 className="font-display text-base font-bold text-slate-900 dark:text-white break-all">
                        {doc.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {doc.subject}
                        </span>
                        <span>•</span>
                        <span>{doc.uploadDate}</span>
                        <span>•</span>
                        <span className="font-mono tabular-nums">{doc.size}</span>
                      </div>
                    </div>

                    {/* Bottom actions */}
                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-white/5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDocName(doc.name);
                          setSubTab('chat');
                          toast.info(`Selected "${doc.name}" for Study Chat.`);
                        }}
                        className="btn-midnight-cerulean px-4 py-1.5 text-[11px]"
                      >
                        <BookOpen className="h-3 w-3 text-[#FF4D8D]" />
                        Ask AI
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDocName(doc.name);
                          setSubTab('tools');
                          setToolMode('summarizer');
                          toast.info(`Ready to summarize "${doc.name}" (demo).`);
                        }}
                        className="btn-secondary-clean px-3.5 py-1.5 text-[11px]"
                      >
                        <Layers className="h-3 w-3 text-[#007BA7] dark:text-[#00A8E8]" />
                        Summarize
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* B. STUDY CHAT */}
      {subTab === 'chat' && (
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#111111] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 dark:border-white/10">
            <div>
              <h3 className="font-display text-sm font-bold">Ask Your Study Doubts</h3>
              <p className="text-[11px] text-slate-500">
                Active sample context: <strong>{selectedDocName}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    id: `init-${Date.now()}`,
                    role: 'assistant',
                    content: 'Started a new demo study chat. Ask anything!',
                    sourceLabel: 'General Educational Explanation (Demo)',
                    timestamp: 'Now',
                  },
                ])
              }
              className="btn-secondary-clean px-3 py-1 text-xs"
            >
              New Chat
            </button>
          </div>

          <div className="h-72 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs space-y-1.5 ${
                    m.role === 'user'
                      ? 'bg-[#007BA7] text-white'
                      : 'bg-slate-100 text-slate-800 dark:bg-white/5 dark:text-slate-200'
                  }`}
                >
                  <p className="leading-relaxed">{m.content}</p>
                  {m.sourceLabel && (
                    <p className="text-[10px] opacity-75 italic">{m.sourceLabel}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-slate-200 dark:border-white/10 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {STUDY_SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSendChat(q)}
                  className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] text-slate-600 hover:border-[#007BA7] dark:border-white/15 dark:text-slate-300"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat();
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={() => toast.info('Use Material Library to attach sample files.')}
                aria-label="Attach file"
                className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:text-[#007BA7] dark:border-white/15"
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a study question..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-white/15 dark:bg-white/5"
              />
              <button
                type="button"
                onClick={onOpenVoice}
                aria-label="Open Voice Assistant"
                title="Talk to MentoAI"
                className="rounded-xl border border-slate-200 p-2.5 text-[#FF4D8D] hover:bg-[#FF4D8D]/10 dark:border-white/15"
              >
                <Mic className="h-4 w-4" />
              </button>
              <button type="submit" className="btn-midnight-cerulean px-4 py-2 text-xs">
                <Send className="h-3.5 w-3.5 text-[#FF4D8D]" />
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* C. AI STUDY TOOLS */}
      {subTab === 'tools' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'summarizer', label: 'Smart Summarizer' },
                { id: 'flashcards', label: 'Flashcard Generator' },
                { id: 'quiz', label: 'Quiz Generator' },
                { id: 'exam', label: 'Exam Preparation' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setToolMode(t.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold border ${
                  toolMode === t.id
                    ? 'border-[#FF4D8D] bg-[#FF4D8D]/15 text-[#FF4D8D]'
                    : 'border-slate-200 text-slate-600 dark:border-white/15 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {toolMode === 'summarizer' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-white/10 dark:bg-[#111111]">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={selectedDocName}
                  onChange={(e) => setSelectedDocName(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0A0A0A]"
                >
                  {docs.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-1.5">
                  {(['Short', 'Medium', 'Detailed'] as const).map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => setSummaryLength(len)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border ${
                        summaryLength === len
                          ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                          : 'border-slate-200 dark:border-white/15'
                      }`}
                    >
                      {len}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSummaryOutput(
                      `${summaryLength} Sample Summary for ${selectedDocName}: Covers core principles, common operations, time/space trade-offs, and key revision checkpoints. (Illustrative demo summary — not generated by a live AI model.)`
                    )
                  }
                  className="btn-midnight-cerulean px-4 py-2 text-xs"
                >
                  Generate Summary
                </button>
              </div>

              {summaryOutput && (
                <div className="rounded-xl bg-slate-50 p-4 text-xs space-y-2 dark:bg-white/5">
                  <p className="leading-relaxed">{summaryOutput}</p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(summaryOutput);
                      toast.success('Summary copied!');
                    }}
                    className="inline-flex items-center gap-1 text-[#007BA7] font-semibold hover:underline"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy Summary
                  </button>
                </div>
              )}
            </div>
          )}

          {toolMode === 'flashcards' && currentFlashcard && (
            <div className="max-w-xl space-y-4">
              <div
                onClick={() => setFlipped((f) => !f)}
                className="cursor-pointer rounded-2xl border border-[#007BA7]/35 bg-white p-8 text-center min-h-[180px] flex flex-col items-center justify-center gap-2 dark:bg-[#111111] shadow-sm"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#007BA7]">
                  {currentFlashcard.subject} · {flipped ? 'Answer' : 'Question'}
                </span>
                <p className="font-display text-base font-bold">
                  {flipped ? currentFlashcard.back : currentFlashcard.front}
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-2">
                  <RotateCw className="h-3 w-3" /> Click card to flip
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setFcIdx((i) => (i - 1 + flashcards.length) % flashcards.length);
                    }}
                    className="btn-secondary-clean px-3.5 py-1.5 text-xs"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setFcIdx((i) => (i + 1) % flashcards.length);
                    }}
                    className="btn-secondary-clean px-3.5 py-1.5 text-xs"
                  >
                    Next
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFlashcards((prev) =>
                        prev.map((fc) =>
                          fc.id === currentFlashcard.id ? { ...fc, status: 'Need Revision' } : fc
                        )
                      );
                      toast.info('Marked as Need Revision.');
                    }}
                    className="btn-secondary-clean px-3 py-1.5 text-xs text-[#FF4D8D]"
                  >
                    Need Revision
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFlashcards((prev) =>
                        prev.map((fc) =>
                          fc.id === currentFlashcard.id ? { ...fc, status: 'Known' } : fc
                        )
                      );
                      toast.success('Marked as Known!');
                    }}
                    className="btn-midnight-cerulean px-4 py-1.5 text-xs"
                  >
                    Mark Known
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Progress: {flashcards.filter((f) => f.status === 'Known').length} /{' '}
                {flashcards.length} Known · Current status: {currentFlashcard.status}
              </p>
            </div>
          )}

          {toolMode === 'quiz' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold">Difficulty:</span>
                {(['Beginner', 'Intermediate', 'Advanced'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setQuizDifficulty(d)}
                    className={`rounded-full px-3 py-1 text-xs border ${
                      quizDifficulty === d
                        ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7]'
                        : 'border-slate-200 dark:border-white/15'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              {SAMPLE_QUIZ_QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 dark:border-white/10 dark:bg-[#111111]"
                >
                  <p className="font-display text-sm font-bold">
                    Q{idx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const chosen = quizAnswers[q.id] === oIdx;
                      const correct = oIdx === q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                          className={`rounded-xl border px-3 py-2 text-left text-xs ${
                            quizSubmitted && correct
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                              : chosen
                              ? 'border-[#007BA7] bg-[#007BA7]/15 text-[#007BA7] dark:text-[#38BDF8]'
                              : 'border-slate-200 dark:border-white/15'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-[11px] text-slate-500">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              ))}

              <div className="flex items-center gap-4">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizSubmitted(true);
                      toast.success('Sample quiz submitted!');
                    }}
                    className="btn-midnight-cerulean px-5 py-2 text-xs"
                  >
                    Submit Quiz
                  </button>
                ) : (
                  <>
                    <span className="font-display text-sm font-bold text-[#007BA7]">
                      Score: {quizScore} / {SAMPLE_QUIZ_QUESTIONS.length} (Sample Quiz)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizSubmitted(false);
                        setQuizAnswers({});
                      }}
                      className="btn-secondary-clean px-4 py-1.5 text-xs"
                    >
                      Retake
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {toolMode === 'exam' && (
            <div className="space-y-3 text-xs">
              {[
                { type: 'Important Question', q: 'Compare Stack and Queue operations with time complexities.' },
                { type: 'Short Answer', q: 'Define Normalization and list 1NF, 2NF, and 3NF.' },
                { type: 'Long Answer', q: 'Explain deadlock prevention vs deadlock avoidance with examples.' },
              ].map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#111111]"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#FF4D8D]">
                    {item.type} (Sample)
                  </span>
                  <p className="mt-1 font-display text-sm font-bold">{item.q}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* D. CONCEPT EXPLAINER */}
      {subTab === 'explainer' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-white/10 dark:bg-[#111111]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={conceptInput}
              onChange={(e) => setConceptInput(e.target.value)}
              placeholder="Enter concept or topic..."
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
            />
            <select
              value={conceptLevel}
              onChange={(e) =>
                setConceptLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0A0A0A]"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <select
              value={conceptStyle}
              onChange={(e) =>
                setConceptStyle(
                  e.target.value as 'Simple explanation' | 'Step-by-step' | 'Real-world example'
                )
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/15 dark:bg-[#0A0A0A]"
            >
              <option value="Simple explanation">Simple explanation</option>
              <option value="Step-by-step">Step-by-step</option>
              <option value="Real-world example">Real-world example</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setExplained(true)}
            className="btn-midnight-cerulean px-5 py-2 text-xs"
          >
            Explain Concept
          </button>

          {explained && (
            <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-xs dark:bg-white/5">
              <p className="font-display text-sm font-bold text-[#007BA7] dark:text-[#38BDF8]">
                {conceptInput} — {conceptLevel} ({conceptStyle})
              </p>
              <p>
                <strong>Overview:</strong> Sample educational walkthrough breaking down{' '}
                {conceptInput} into intuitive principles.
              </p>
              <p>
                <strong>Example:</strong> Imagine two students each holding a single pen and waiting
                for the other to release theirs before writing. Neither can proceed—a classic
                circular wait.
              </p>
              <p className="text-[11px] text-slate-400">
                Illustrative demo explanation; no live AI model is connected.
              </p>
            </div>
          )}
        </div>
      )}

      {/* E. STUDY PLANNER */}
      {subTab === 'planner' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">My Study Planner</h3>
            <span className="font-mono text-xs font-semibold text-[#007BA7]">
              {completedTasksCount} / {tasks.length} Completed
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTaskSubject.trim()) return;
              setTasks((prev) => [
                {
                  id: `st-${Date.now()}`,
                  subject: newTaskSubject.trim(),
                  date: newTaskDate,
                  duration: newTaskDuration,
                  completed: false,
                },
                ...prev,
              ]);
              setNewTaskSubject('');
              toast.success('Added task to Study Planner.');
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              type="text"
              value={newTaskSubject}
              onChange={(e) => setNewTaskSubject(e.target.value)}
              placeholder="Add subject or topic..."
              className="flex-1 min-w-[200px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
            />
            <input
              type="text"
              value={newTaskDate}
              onChange={(e) => setNewTaskDate(e.target.value)}
              className="w-28 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
            />
            <input
              type="text"
              value={newTaskDuration}
              onChange={(e) => setNewTaskDuration(e.target.value)}
              className="w-24 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-white/5"
            />
            <button type="submit" className="btn-midnight-cerulean px-4 py-2 text-xs">
              <Plus className="h-3.5 w-3.5 text-[#FF4D8D]" /> Add Task
            </button>
          </form>

          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {tasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() =>
                      setTasks((prev) =>
                        prev.map((x) => (x.id === t.id ? { ...x, completed: !x.completed } : x))
                      )
                    }
                    className="rounded border-slate-300 text-[#007BA7]"
                  />
                  <div>
                    <p className={`font-semibold ${t.completed ? 'line-through text-slate-400' : ''}`}>
                      {t.subject}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {t.date} · {t.duration} {t.deadline ? `· Due ${t.deadline}` : ''}
                    </p>
                  </div>
                </label>
                <button
                  type="button"
                  onClick={() => setTasks((prev) => prev.filter((x) => x.id !== t.id))}
                  className="text-slate-400 hover:text-[#FF4D8D]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
