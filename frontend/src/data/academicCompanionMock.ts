export type VoiceLanguage = 'English' | 'Hindi' | 'Odia';

export interface StudyDocument {
  id: string;
  name: string;
  subject: string;
  fileType: 'PDF' | 'DOCX' | 'PPTX' | 'TXT';
  uploadDate: string;
  size: string;
  status: 'Ready (Demo)' | 'Indexed (Sample)';
}

export interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sourceLabel?: string;
  timestamp: string;
}

export interface FlashcardItem {
  id: string;
  subject: string;
  front: string;
  back: string;
  status: 'Unmarked' | 'Known' | 'Need Revision';
}

export interface QuizQuestion {
  id: string;
  subject: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningTopic {
  id: string;
  phase: string;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  resource: string;
  completed: boolean;
}

export interface MiniProjectItem {
  id: string;
  title: string;
  description: string;
  skills: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  outcome: string;
  status: 'Planned' | 'In Progress' | 'Completed';
}

export interface CampusNotice {
  id: string;
  title: string;
  category: 'Academic' | 'Examination' | 'Placement' | 'Club' | 'Event' | 'Scholarship';
  publishedDate: string;
  lastUpdated: string;
  source: string;
  important: boolean;
  body: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  dateTime: string;
  location: string;
  organizer: string;
  deadline: string;
  description: string;
}

export interface StudyTask {
  id: string;
  subject: string;
  date: string;
  duration: string;
  deadline?: string;
  completed: boolean;
}

export const INITIAL_STUDY_DOCS: StudyDocument[] = [
  {
    id: 'doc-1',
    name: 'DSA_Stacks_and_Queues.pdf',
    subject: 'Data Structures',
    fileType: 'PDF',
    uploadDate: 'Dec 10, 2026',
    size: '1.4 MB',
    status: 'Ready (Demo)',
  },
  {
    id: 'doc-2',
    name: 'DBMS_Normalization_Notes.docx',
    subject: 'Database Systems',
    fileType: 'DOCX',
    uploadDate: 'Dec 08, 2026',
    size: '420 KB',
    status: 'Indexed (Sample)',
  },
  {
    id: 'doc-3',
    name: 'Operating_Systems_Unit3.pptx',
    subject: 'Operating Systems',
    fileType: 'PPTX',
    uploadDate: 'Dec 05, 2026',
    size: '2.8 MB',
    status: 'Ready (Demo)',
  },
  {
    id: 'doc-4',
    name: 'Python_Async_CheatSheet.txt',
    subject: 'Python Programming',
    fileType: 'TXT',
    uploadDate: 'Dec 02, 2026',
    size: '18 KB',
    status: 'Ready (Demo)',
  },
];

export const STUDY_SUGGESTED_QUESTIONS = [
  'Explain this topic in simple words.',
  'Summarize my uploaded notes.',
  'Give me important exam questions.',
  'Explain this concept with an example.',
  'Create a short quiz from this topic.',
];

export const INITIAL_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    subject: 'Data Structures',
    front: 'What is the core difference between a Stack and a Queue?',
    back: 'A Stack follows LIFO (Last In, First Out), whereas a Queue follows FIFO (First In, First Out).',
    status: 'Unmarked',
  },
  {
    id: 'fc-2',
    subject: 'Database Systems',
    front: 'What does Third Normal Form (3NF) eliminate?',
    back: 'Transitive dependencies — non-key attributes must depend only on the primary key.',
    status: 'Unmarked',
  },
  {
    id: 'fc-3',
    subject: 'Operating Systems',
    front: 'Name the four necessary conditions for a deadlock.',
    back: 'Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
    status: 'Unmarked',
  },
];

export const SAMPLE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'qz-1',
    subject: 'Data Structures',
    topic: 'Stacks & Queues',
    difficulty: 'Beginner',
    question: 'Which data structure follows the Last-In, First-Out (LIFO) principle?',
    options: ['Queue', 'Stack', 'Linked List', 'Binary Heap'],
    correctIndex: 1,
    explanation: 'A Stack pushes and pops elements from the same end (the top), following LIFO.',
  },
  {
    id: 'qz-2',
    subject: 'Database Systems',
    topic: 'Normalization',
    difficulty: 'Intermediate',
    question: 'Which normal form specifically removes partial dependencies on a composite key?',
    options: ['1NF', '2NF', 'BCNF', '4NF'],
    correctIndex: 1,
    explanation: 'Second Normal Form (2NF) ensures non-prime attributes depend on the whole composite key.',
  },
  {
    id: 'qz-3',
    subject: 'Operating Systems',
    topic: 'Deadlocks',
    difficulty: 'Beginner',
    question: 'Which algorithm is commonly used for deadlock avoidance?',
    options: ["Banker's Algorithm", 'Bubble Sort', 'Round Robin', 'Binary Search'],
    correctIndex: 0,
    explanation: "Banker's Algorithm checks whether granting a resource request leaves the system in a safe state.",
  },
];

export const LEARNING_GOAL_OPTIONS = [
  'Frontend Development',
  'Backend Development',
  'Full Stack Development',
  'Data Analytics',
  'Artificial Intelligence and Machine Learning',
  'Python Programming',
  'Java Programming',
  'Cybersecurity',
  'UI/UX Design',
  'Cloud Computing',
];

export const INITIAL_LEARNING_TOPICS: LearningTopic[] = [
  {
    id: 'lt-1',
    phase: 'Phase 1 – Fundamentals',
    title: 'HTML & Semantic Structure',
    description: 'Accessible markup, forms, landmarks, and SEO basics.',
    difficulty: 'Beginner',
    estimatedTime: '4 hrs',
    resource: 'MDN HTML Guide (Sample Resource)',
    completed: true,
  },
  {
    id: 'lt-2',
    phase: 'Phase 1 – Fundamentals',
    title: 'CSS Layout & Responsive Design',
    description: 'Flexbox, CSS Grid, fluid spacing, and mobile-first breakpoints.',
    difficulty: 'Beginner',
    estimatedTime: '6 hrs',
    resource: 'Responsive Layouts Workbook',
    completed: true,
  },
  {
    id: 'lt-3',
    phase: 'Phase 2 – Modern Frontend',
    title: 'React Components & Hooks',
    description: 'Reusable functional components, useState, useEffect, and state flow.',
    difficulty: 'Intermediate',
    estimatedTime: '10 hrs',
    resource: 'React Hooks Practical Lab',
    completed: false,
  },
  {
    id: 'lt-4',
    phase: 'Phase 3 – Practical Development',
    title: 'API Integration & Git Workflows',
    description: 'Async fetch patterns, error states, branching, and pull requests.',
    difficulty: 'Intermediate',
    estimatedTime: '6 hrs',
    resource: 'REST API Client Guide',
    completed: false,
  },
  {
    id: 'lt-5',
    phase: 'Phase 4 – Project Building',
    title: 'Build & Deploy Portfolio App',
    description: 'Ship a responsive portfolio and task manager to production.',
    difficulty: 'Intermediate',
    estimatedTime: '8 hrs',
    resource: 'Deployment Checklist (Vercel/Netlify)',
    completed: false,
  },
];

export const INITIAL_MINI_PROJECTS: MiniProjectItem[] = [
  {
    id: 'mp-1',
    title: 'Personal Portfolio Website',
    description: 'Responsive portfolio highlighting verified skills and coursework projects.',
    skills: ['HTML', 'CSS', 'React'],
    difficulty: 'Beginner',
    outcome: 'Live portfolio URL ready for internship applications.',
    status: 'Completed',
  },
  {
    id: 'mp-2',
    title: 'Task Management Application',
    description: 'Interactive task board with priority tags, filters, and local persistence.',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
    difficulty: 'Intermediate',
    outcome: 'Demonstrates state management and CRUD UI patterns.',
    status: 'In Progress',
  },
  {
    id: 'mp-3',
    title: 'Campus Event Discovery Micro-App',
    description: 'Searchable event feed with bookmarks and category filters.',
    skills: ['React', 'API Integration', 'Responsive UI'],
    difficulty: 'Intermediate',
    outcome: 'Shareable GitHub repository for Skill Passport.',
    status: 'Planned',
  },
];

export const CAMPUS_SUGGESTED_QUESTIONS = [
  'What are the library opening hours?',
  'How can I apply for a library membership?',
  'Where is the computer laboratory?',
  'How do I join a college club?',
  'What documents are required for a scholarship application?',
  'How can I contact the placement cell?',
  'What events are happening this week?',
  'Where can I find examination notices?',
];

export const CAMPUS_FACILITIES = [
  { name: 'Central Library', info: 'Illustrative: Reading hall, reference books, and study cubicles. Verify hours on the official portal.' },
  { name: 'Laboratories', info: 'Illustrative: Department labs for programming, electronics, and systems coursework.' },
  { name: 'Computer Centre', info: 'Illustrative: High-speed workstations and printing access for registered students.' },
  { name: 'Sports Facilities', info: 'Illustrative: Indoor/outdoor courts and fitness access managed by the sports office.' },
  { name: 'Wi-Fi & Internet', info: 'Illustrative: Campus network credentials issued through the IT helpdesk.' },
  { name: 'Cafeteria', info: 'Illustrative: Student dining and snack options across campus blocks.' },
  { name: 'Hostel & Transportation', info: 'Illustrative: Residential blocks and campus shuttle schedules via administration.' },
];

export const STUDENT_SERVICES = [
  { name: 'Academic Office', info: 'Course registration, transcripts, and enrollment inquiries (check official directory).' },
  { name: 'Examination Cell', info: 'Exam schedules, hall tickets, and re-evaluation procedures.' },
  { name: 'Placement Cell', info: 'Internship drives, resume workshops, and recruiter coordination.' },
  { name: 'Scholarship Information', info: 'Merit and need-based application windows and document checklists.' },
  { name: 'Student Support', info: 'Counseling, accessibility accommodations, and academic mentoring.' },
  { name: 'Administrative Services', info: 'ID cards, bonafide certificates, and campus approvals.' },
];

export const CAMPUS_CLUBS = [
  { name: 'IEEE Student Branch', category: 'Technical', info: 'Workshops, technical paper sessions, and hardware/software hackathons.' },
  { name: 'Coding & Open-Source Club', category: 'Coding', info: 'Weekly DSA practice, web sprints, and collaborative GitHub projects.' },
  { name: 'Cultural & Media Society', category: 'Cultural', info: 'Music, drama, photography, and annual campus festival planning.' },
  { name: 'Entrepreneurship Cell (E-Cell)', category: 'Community', info: 'Startup pitch nights, founder talks, and team formation.' },
  { name: 'Sports & Athletics Club', category: 'Sports', info: 'Inter-college tournaments and evening fitness leagues.' },
];

export const CAMPUS_EVENTS: CampusEvent[] = [
  {
    id: 'ev-1',
    title: 'Sample Workshop: React & FastAPI Foundations',
    dateTime: 'Dec 18, 2026 · 4:00 PM',
    location: 'Auditorium B (Illustrative)',
    organizer: 'Coding Club',
    deadline: 'Dec 17, 2026',
    description: 'Hands-on session covering component architecture and REST API basics.',
  },
  {
    id: 'ev-2',
    title: 'Illustrative Winter Mini-Hackathon',
    dateTime: 'Dec 22, 2026 · 9:00 AM',
    location: 'Innovation Hub (Illustrative)',
    organizer: 'IEEE Student Branch',
    deadline: 'Dec 20, 2026',
    description: '24-hour student team build focused on campus accessibility tools.',
  },
  {
    id: 'ev-3',
    title: 'Sample Seminar: Preparing for Summer Internships',
    dateTime: 'Dec 26, 2026 · 2:30 PM',
    location: 'Online (Meeting Link Placeholder)',
    organizer: 'Placement Cell (Sample)',
    deadline: 'Open',
    description: 'Resume review tips, Skill Passport showcase strategies, and Q&A.',
  },
];

export const CAMPUS_NOTICES: CampusNotice[] = [
  {
    id: 'nt-1',
    title: 'Sample Notice: End-Semester Exam Schedule Preview',
    category: 'Examination',
    publishedDate: 'Dec 09, 2026',
    lastUpdated: 'Dec 10, 2026',
    source: 'Illustrative Examination Cell',
    important: true,
    body: 'This is a sample notice for UI demonstration. Always verify official examination dates on your college portal.',
  },
  {
    id: 'nt-2',
    title: 'Sample Announcement: Internship Resume Clinic',
    category: 'Placement',
    publishedDate: 'Dec 07, 2026',
    lastUpdated: 'Dec 07, 2026',
    source: 'Illustrative Placement Cell',
    important: true,
    body: 'Bring your latest resume and Skill Passport draft for peer and mentor feedback.',
  },
  {
    id: 'nt-3',
    title: 'Sample Update: Merit Scholarship Document Checklist',
    category: 'Scholarship',
    publishedDate: 'Dec 04, 2026',
    lastUpdated: 'Dec 05, 2026',
    source: 'Illustrative Student Services',
    important: false,
    body: 'Keep academic transcripts and bonafide certificates ready. Confirm official deadlines with your institute.',
  },
];

export const VOICE_EXAMPLES: Record<
  VoiceLanguage,
  { label: string; sampleQuestion: string; sampleResponse: string; routeHint: string }[]
> = {
  English: [
    {
      label: 'Academic',
      sampleQuestion: 'Explain the difference between stack and queue.',
      sampleResponse:
        'A stack works on Last-In, First-Out (LIFO), like a pile of books. A queue works on First-In, First-Out (FIFO), like a line at a library counter.',
      routeHint: 'Study Assistant',
    },
    {
      label: 'Learning',
      sampleQuestion: 'What should I study next for Frontend Development?',
      sampleResponse:
        'Your roadmap shows Phase 2: React Components and Hooks. Start with state management and try building a small task tracker.',
      routeHint: 'My Learning Path',
    },
    {
      label: 'Campus',
      sampleQuestion: 'What events are coming up?',
      sampleResponse:
        'Sample campus events include the React & FastAPI Workshop on Dec 18 and the Winter Mini-Hackathon on Dec 22. Check your official college portal for verified dates.',
      routeHint: 'Campus Companion',
    },
  ],
  Hindi: [
    {
      label: 'Academic',
      sampleQuestion: 'Stack और Queue के बीच क्या अंतर है?',
      sampleResponse:
        'Stack Last-In, First-Out (LIFO) नियम पर काम करता है, जबकि Queue First-In, First-Out (FIFO) नियम पर काम करती है।',
      routeHint: 'Study Assistant',
    },
    {
      label: 'Learning',
      sampleQuestion: 'Frontend Development के लिए आगे क्या पढ़ना चाहिए?',
      sampleResponse:
        'आपके रोडमैप के अनुसार अगला चरण React Components और Hooks है। एक छोटा Task Manager प्रोजेक्ट बनाकर अभ्यास करें।',
      routeHint: 'My Learning Path',
    },
  ],
  Odia: [
    {
      label: 'Academic',
      sampleQuestion: 'Stack ଏବଂ Queue ମଧ୍ୟରେ ପାର୍ଥକ୍ୟ କଣ?',
      sampleResponse:
        'Stack LIFO (Last-In, First-Out) ନୀତିରେ କାମ କରେ, ଏବଂ Queue FIFO (First-In, First-Out) ନୀତିରେ କାମ କରେ।',
      routeHint: 'Study Assistant',
    },
    {
      label: 'Learning',
      sampleQuestion: 'Frontend Development ପାଇଁ ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ କଣ?',
      sampleResponse:
        'ଆପଣଙ୍କ ରୋଡମ୍ୟାପ୍ ଅନୁଯାୟୀ React Components ଏବଂ Hooks ଶିଖିବା ଆରମ୍ଭ କରନ୍ତୁ।',
      routeHint: 'My Learning Path',
    },
  ],
};

export const INITIAL_STUDY_TASKS: StudyTask[] = [
  {
    id: 'st-1',
    subject: 'Data Structures: Stacks & Queues',
    date: 'Today',
    duration: '45 min',
    deadline: 'Dec 15, 2026',
    completed: false,
  },
  {
    id: 'st-2',
    subject: 'DBMS Normalization Practice',
    date: 'Tomorrow',
    duration: '60 min',
    completed: false,
  },
  {
    id: 'st-3',
    subject: 'React Hooks Revision',
    date: 'Yesterday',
    duration: '40 min',
    completed: true,
  },
];
