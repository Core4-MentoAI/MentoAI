export interface EnrolledCourse {
  id: string;
  name: string;
  category: 'Programming' | 'Web Development' | 'Database' | 'Communication' | 'Problem Solving';
  progress: number;
  lastAccessed: string;
  status: 'In Progress' | 'Completed';
  nextLesson: string;
}

export interface AcquiredSkill {
  id: string;
  name: string;
  category: 'Programming' | 'Web Development' | 'Database' | 'Communication' | 'Problem Solving';
  proficiency: number;
  evidence: string;
  acquiredDate: string;
}

export interface CompletedProject {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  completionDate: string;
  githubUrl: string;
}

export interface InternshipMatch {
  id: string;
  role: string;
  company: string;
  requiredSkills: string[];
  compatibilityScore: number; // Illustrative compatibility score, not selection probability
  deadline: string;
  location: string;
  stipend: string;
  reason: string;
}

export const ENROLLED_COURSES: EnrolledCourse[] = [
  {
    id: 'crs-1',
    name: 'FastAPI & Asynchronous Backend Engineering',
    category: 'Web Development',
    progress: 74,
    lastAccessed: 'Today, 10:15 AM',
    status: 'In Progress',
    nextLesson: 'Module 4: Dependency Injection & JWT Guards',
  },
  {
    id: 'crs-2',
    name: 'PostgreSQL Indexing & Query Optimization',
    category: 'Database',
    progress: 62,
    lastAccessed: 'Yesterday',
    status: 'In Progress',
    nextLesson: 'Module 3: Composite Indexes & EXPLAIN ANALYZE',
  },
  {
    id: 'crs-3',
    name: 'Data Structures & Dynamic Programming',
    category: 'Problem Solving',
    progress: 85,
    lastAccessed: '2 days ago',
    status: 'In Progress',
    nextLesson: 'Module 6: Graph Shortest Paths & Memoization',
  },
  {
    id: 'crs-4',
    name: 'Docker Containers & Cloud CI/CD',
    category: 'Programming',
    progress: 48,
    lastAccessed: '4 days ago',
    status: 'In Progress',
    nextLesson: 'Module 2: Multi-Stage Dockerfiles',
  },
];

export const ACQUIRED_SKILLS: AcquiredSkill[] = [
  { id: 'sk-1', name: 'TypeScript', category: 'Programming', proficiency: 88, evidence: 'CampusFlow Repo + Assessment', acquiredDate: 'Nov 2026' },
  { id: 'sk-2', name: 'Python', category: 'Programming', proficiency: 84, evidence: 'MentoAI Python Quiz (90%)', acquiredDate: 'Dec 2026' },
  { id: 'sk-3', name: 'JavaScript (ES2023)', category: 'Programming', proficiency: 90, evidence: '3 Web Projects Verified', acquiredDate: 'Aug 2026' },
  { id: 'sk-4', name: 'React.js', category: 'Web Development', proficiency: 89, evidence: 'Faculty Web Lab Verified', acquiredDate: 'Nov 2026' },
  { id: 'sk-5', name: 'Tailwind CSS', category: 'Web Development', proficiency: 86, evidence: 'UI Component Library Repo', acquiredDate: 'Oct 2026' },
  { id: 'sk-6', name: 'REST APIs & FastAPI', category: 'Web Development', proficiency: 66, evidence: 'Course Checkpoint Attached', acquiredDate: 'Dec 2026' },
  { id: 'sk-7', name: 'SQL & PostgreSQL', category: 'Database', proficiency: 74, evidence: 'DBMS Schema Certificate', acquiredDate: 'Oct 2026' },
  { id: 'sk-8', name: 'Relational Modeling', category: 'Database', proficiency: 76, evidence: 'Transit DB Project', acquiredDate: 'Sep 2026' },
  { id: 'sk-9', name: 'Technical Documentation', category: 'Communication', proficiency: 82, evidence: 'Open-Source Maintainer Docs', acquiredDate: 'Oct 2026' },
  { id: 'sk-10', name: 'Hackathon Pitching', category: 'Communication', proficiency: 80, evidence: 'Campus Hackathon Finalist', acquiredDate: 'Sep 2026' },
  { id: 'sk-11', name: 'Algorithms & Graphs', category: 'Problem Solving', proficiency: 81, evidence: 'DSA Lab Assessment', acquiredDate: 'Nov 2026' },
  { id: 'sk-12', name: 'System Debugging', category: 'Problem Solving', proficiency: 78, evidence: 'GitHub PR Audit', acquiredDate: 'Dec 2026' },
];

export const COMPLETED_PROJECTS: CompletedProject[] = [
  {
    id: 'prj-1',
    title: 'CampusFlow Event & Club Portal',
    description: 'Full-stack portal serving 1,400+ students for club registrations and room bookings.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS'],
    completionDate: 'Nov 2026',
    githubUrl: 'https://github.com/aarav-dev/campusflow',
  },
  {
    id: 'prj-2',
    title: 'Smart Transit Accessibility Tracker',
    description: 'Real-time campus shuttle tracker built with accessible route alerts and live ETA.',
    technologies: ['React', 'Node.js', 'Leaflet Maps'],
    completionDate: 'Sep 2026',
    githubUrl: 'https://github.com/aarav-dev/campus-transit',
  },
  {
    id: 'prj-3',
    title: 'PostgreSQL Query Benchmark Suite',
    description: 'Automated B-Tree vs GIN index performance analyzer with EXPLAIN JSON parsing.',
    technologies: ['Python', 'PostgreSQL', 'SQLAlchemy'],
    completionDate: 'Oct 2026',
    githubUrl: 'https://github.com/aarav-dev/pg-bench',
  },
  {
    id: 'prj-4',
    title: 'Markdown Study Note Summarizer',
    description: 'CLI and web utility converting lecture transcripts into structured revision checklists.',
    technologies: ['Python', 'FastAPI', 'TypeScript'],
    completionDate: 'Aug 2026',
    githubUrl: 'https://github.com/aarav-dev/note-digest',
  },
  {
    id: 'prj-5',
    title: 'Accessible UI Design Tokens Kit',
    description: 'WCAG AA compliant dark/light theme token package for student hackathon teams.',
    technologies: ['TypeScript', 'Tailwind CSS', 'Storybook'],
    completionDate: 'Jul 2026',
    githubUrl: 'https://github.com/aarav-dev/a11y-tokens',
  },
  {
    id: 'prj-6',
    title: 'Algorithm Visualizer Playground',
    description: 'Interactive step-by-step visualizer for Dijkstra, BFS, and dynamic programming tables.',
    technologies: ['React', 'JavaScript', 'CSS Grid'],
    completionDate: 'Jun 2026',
    githubUrl: 'https://github.com/aarav-dev/algo-playground',
  },
];

export const RECOMMENDED_INTERNSHIPS: InternshipMatch[] = [
  {
    id: 'int-1',
    role: 'Frontend & Product Engineering Intern',
    company: 'LinearFlow Labs',
    requiredSkills: ['React.js', 'TypeScript', 'Tailwind CSS'],
    compatibilityScore: 91,
    deadline: 'Dec 18, 2026',
    location: 'Bengaluru · Hybrid',
    stipend: '₹45,000 / mo',
    reason: 'Strong overlap with your verified React.js, TypeScript, and CampusFlow UI work.',
  },
  {
    id: 'int-2',
    role: 'Full Stack Software Intern',
    company: 'CloudScale Systems',
    requiredSkills: ['React.js', 'Python', 'REST APIs & FastAPI', 'SQL & PostgreSQL'],
    compatibilityScore: 84,
    deadline: 'Dec 23, 2026',
    location: 'Remote (India)',
    stipend: '₹50,000 / mo',
    reason: 'Matches React.js & Python; finishing your FastAPI course increases alignment.',
  },
  {
    id: 'int-3',
    role: 'Applied AI & Web Intern',
    company: 'Veritas EduTech',
    requiredSkills: ['Python', 'REST APIs & FastAPI', 'React.js'],
    compatibilityScore: 81,
    deadline: 'Dec 27, 2026',
    location: 'Hyderabad · On-site',
    stipend: '₹40,000 / mo',
    reason: 'Aligns with your Python assessment and study-note summarizer project.',
  },
  {
    id: 'int-4',
    role: 'Backend & Database Engineering Intern',
    company: 'NexusPay Core',
    requiredSkills: ['Python', 'SQL & PostgreSQL', 'REST APIs & FastAPI'],
    compatibilityScore: 78,
    deadline: 'Dec 19, 2026',
    location: 'Pune · Hybrid',
    stipend: '₹55,000 / mo',
    reason: 'Backed by your PostgreSQL Benchmark project and Python proficiency.',
  },
  {
    id: 'int-5',
    role: 'Design Systems Engineering Intern',
    company: 'PixelCraft Studio',
    requiredSkills: ['React.js', 'Tailwind CSS', 'TypeScript'],
    compatibilityScore: 89,
    deadline: 'Dec 29, 2026',
    location: 'Remote (India)',
    stipend: '₹38,000 / mo',
    reason: 'Direct match with your Accessible UI Design Tokens Kit.',
  },
  {
    id: 'int-6',
    role: 'Junior Platform Developer Intern',
    company: 'FinStack Technologies',
    requiredSkills: ['TypeScript', 'SQL & PostgreSQL', 'Algorithms & Graphs'],
    compatibilityScore: 76,
    deadline: 'Jan 04, 2027',
    location: 'Mumbai · Hybrid',
    stipend: '₹42,000 / mo',
    reason: 'Matches TypeScript and DSA coursework; adding Docker strengthens fit.',
  },
  {
    id: 'int-7',
    role: 'Developer Tools Engineering Intern',
    company: 'BuildGrid Dev',
    requiredSkills: ['TypeScript', 'Python', 'Technical Documentation'],
    compatibilityScore: 82,
    deadline: 'Jan 08, 2027',
    location: 'Remote (India)',
    stipend: '₹48,000 / mo',
    reason: 'Combines your TypeScript/Python stack with verified open-source documentation.',
  },
  {
    id: 'int-8',
    role: 'Software Engineering Intern (Core)',
    company: 'OrbitCloud India',
    requiredSkills: ['Algorithms & Graphs', 'Python', 'SQL & PostgreSQL'],
    compatibilityScore: 75,
    deadline: 'Jan 12, 2027',
    location: 'Bengaluru · On-site',
    stipend: '₹52,000 / mo',
    reason: 'Good match with your DSA and database modeling foundation.',
  },
];

// Derived directly from ACQUIRED_SKILLS so counts & percentages stay synchronized
const CATEGORY_COLORS: Record<AcquiredSkill['category'], string> = {
  Programming: '#007BA7',
  'Web Development': '#FF4D8D',
  Database: '#00A8E8',
  Communication: '#FB7185',
  'Problem Solving': '#38BDF8',
};

export const SKILL_DISTRIBUTION_DATA = (
  ['Programming', 'Web Development', 'Database', 'Communication', 'Problem Solving'] as const
).map((cat) => {
  const count = ACQUIRED_SKILLS.filter((s) => s.category === cat).length;
  return {
    name: cat,
    count,
    value: Math.round((count / ACQUIRED_SKILLS.length) * 100),
    color: CATEGORY_COLORS[cat],
  };
});

export const WEEKLY_LEARNING_DATA = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 3.2 },
  { day: 'Wed', hours: 2.1 },
  { day: 'Thu', hours: 3.9 },
  { day: 'Fri', hours: 2.8 },
  { day: 'Sat', hours: 4.6 },
  { day: 'Sun', hours: 3.4 },
];

export const SKILL_PROGRESS_DATA = [
  { skill: 'React.js', progress: 89 },
  { skill: 'TypeScript', progress: 88 },
  { skill: 'Python', progress: 84 },
  { skill: 'Algorithms', progress: 81 },
  { skill: 'SQL & Postgres', progress: 74 },
  { skill: 'FastAPI', progress: 66 },
];

export const RECENT_LEARNING_ACTIVITY = [
  ...ENROLLED_COURSES.map((c) => ({
    id: c.id,
    topic: c.name,
    category: c.category,
    lastAccessed: c.lastAccessed,
    progress: c.progress,
    status: c.status,
  })),
  {
    id: 'crs-5',
    topic: 'React Component Architecture & Hooks',
    category: 'Web Development',
    lastAccessed: '5 days ago',
    progress: 100,
    status: 'Completed' as const,
  },
];

export const AI_RECOMMENDATIONS = [
  {
    id: 'rec-1',
    title: 'Finish FastAPI Module 4: Dependency Injection',
    type: 'Course Next Step',
    reason: 'Raises your Full Stack internship compatibility across 3 matched roles.',
  },
  {
    id: 'rec-2',
    title: 'Containerize CampusFlow with Multi-Stage Docker',
    type: 'Portfolio Project',
    reason: 'Addresses your lowest skill progress area (Docker & CI/CD).',
  },
];

export const UPCOMING_DEADLINES = [
  { id: 'dl-1', title: 'CS312 FastAPI Quiz Checkpoint', date: 'Dec 15, 2026', priority: 'High' as const },
  { id: 'dl-2', title: 'LinearFlow Frontend Intern Application', date: 'Dec 18, 2026', priority: 'High' as const },
  { id: 'dl-3', title: 'NexusPay Backend Intern Deadline', date: 'Dec 19, 2026', priority: 'Medium' as const },
  { id: 'dl-4', title: 'Smart Campus Hackathon Team Lock', date: 'Dec 21, 2026', priority: 'Low' as const },
];

export const SKILL_GAPS = [
  { name: 'REST APIs & FastAPI', current: 66, target: 85 },
  { name: 'Docker & Cloud CI/CD', current: 48, target: 75 },
  { name: 'PostgreSQL Query Tuning', current: 74, target: 85 },
];
