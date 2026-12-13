export type PassportVerificationStatus =
  | 'Self-reported'
  | 'Evidence attached'
  | 'Assessment completed'
  | 'Independently verified';

export type PassportSkillCategory =
  | 'Programming Languages'
  | 'Web Development'
  | 'Database Management'
  | 'Tools & Technologies'
  | 'Core Computer Science'
  | 'Soft Skills';

export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type EvidenceType =
  | 'Certificate'
  | 'Project'
  | 'GitHub Repository'
  | 'Coursework'
  | 'Assessment Result'
  | 'Other';

export interface PassportProfile {
  name: string;
  college: string;
  degreeBranch: string;
  academicYear: string;
  graduationYear: string;
  interests: string[];
  bio: string;
}

export interface SkillHistoryEvent {
  id: string;
  label: string;
  date: string;
}

export interface PassportSkill {
  id: string;
  name: string;
  category: PassportSkillCategory;
  proficiency: ProficiencyLevel;
  status: PassportVerificationStatus;
  dateAdded: string;
  lastUpdated: string;
  assessmentResult?: string;
  history: SkillHistoryEvent[];
}

export interface PassportEvidence {
  id: string;
  name: string;
  type: EvidenceType;
  relatedSkills: string[];
  sourceOrIssuer: string;
  dateAdded: string;
  status: PassportVerificationStatus;
  description?: string;
  technologies?: string[];
  url?: string;
  score?: string;
  fileName?: string;
  fileSize?: string;
}

export interface AISkillSuggestion {
  id: string;
  skillName: string;
  category: PassportSkillCategory;
  sourceDocument: string;
  confidence: number;
  explanation: string;
}

export const INITIAL_PASSPORT_PROFILE: PassportProfile = {
  name: 'Aarav Sharma',
  college: 'National Institute of Technology',
  degreeBranch: 'B.Tech in Computer Science & Engineering',
  academicYear: '3rd Year (Semester 6)',
  graduationYear: '2027',
  interests: ['Full Stack Engineering', 'Applied AI', 'Developer Tools', 'System Design'],
  bio: 'Computer Science undergraduate building accessible web products and backend APIs. Focused on turning coursework and hackathon builds into verifiable engineering proof.',
};

export const INITIAL_PASSPORT_SKILLS: PassportSkill[] = [
  {
    id: 'ps-1',
    name: 'Python',
    category: 'Programming Languages',
    proficiency: 'Advanced',
    status: 'Evidence attached',
    dateAdded: 'Aug 2026',
    lastUpdated: '2 days ago',
    history: [
      { id: 'h1', label: 'Skill added as Self-reported', date: 'Aug 2026' },
      { id: 'h2', label: 'Evidence attached: FastAPI Task Service Repo', date: 'Nov 2026' },
    ],
  },
  {
    id: 'ps-2',
    name: 'Java',
    category: 'Programming Languages',
    proficiency: 'Intermediate',
    status: 'Assessment completed',
    dateAdded: 'Sep 2026',
    lastUpdated: '5 days ago',
    assessmentResult: '88% (Core Java & OOP)',
    history: [
      { id: 'h3', label: 'Skill added', date: 'Sep 2026' },
      { id: 'h4', label: 'Assessment completed (88%)', date: 'Dec 2026' },
    ],
  },
  {
    id: 'ps-3',
    name: 'React.js',
    category: 'Web Development',
    proficiency: 'Intermediate',
    status: 'Evidence attached',
    dateAdded: 'Jul 2026',
    lastUpdated: '1 day ago',
    history: [
      { id: 'h5', label: 'Skill added', date: 'Jul 2026' },
      { id: 'h6', label: 'Evidence attached: CampusFlow Event Portal', date: 'Nov 2026' },
    ],
  },
  {
    id: 'ps-4',
    name: 'SQL',
    category: 'Database Management',
    proficiency: 'Beginner',
    status: 'Self-reported',
    dateAdded: 'Oct 2026',
    lastUpdated: '1 week ago',
    history: [{ id: 'h7', label: 'Skill added as Self-reported', date: 'Oct 2026' }],
  },
  {
    id: 'ps-5',
    name: 'Git & GitHub',
    category: 'Tools & Technologies',
    proficiency: 'Intermediate',
    status: 'Evidence attached',
    dateAdded: 'Aug 2026',
    lastUpdated: '4 days ago',
    history: [
      { id: 'h8', label: 'Skill added', date: 'Aug 2026' },
      { id: 'h9', label: 'Evidence attached: Open-Source PRs', date: 'Nov 2026' },
    ],
  },
  {
    id: 'ps-6',
    name: 'Data Structures & Algorithms',
    category: 'Core Computer Science',
    proficiency: 'Intermediate',
    status: 'Assessment completed',
    dateAdded: 'Sep 2026',
    lastUpdated: '3 days ago',
    assessmentResult: '84% (Graphs & DP)',
    history: [
      { id: 'h10', label: 'Skill added', date: 'Sep 2026' },
      { id: 'h11', label: 'Assessment completed (84%)', date: 'Dec 2026' },
    ],
  },
  {
    id: 'ps-7',
    name: 'Communication',
    category: 'Soft Skills',
    proficiency: 'Intermediate',
    status: 'Independently verified',
    dateAdded: 'Sep 2026',
    lastUpdated: '6 days ago',
    history: [
      { id: 'h12', label: 'Skill added', date: 'Sep 2026' },
      { id: 'h13', label: 'Independently verified by Campus Hackathon Jury', date: 'Sep 2026' },
    ],
  },
];

export const INITIAL_PASSPORT_EVIDENCE: PassportEvidence[] = [
  {
    id: 'pe-1',
    name: 'CampusFlow Event Portal',
    type: 'Project',
    relatedSkills: ['React.js'],
    sourceOrIssuer: 'GitHub · aarav-dev/campusflow',
    dateAdded: 'Nov 2026',
    status: 'Evidence attached',
    description: 'Full-stack campus event & room booking portal serving 1,400+ students.',
    technologies: ['React.js', 'TypeScript', 'Tailwind CSS'],
    url: 'https://github.com/aarav-dev/campusflow',
  },
  {
    id: 'pe-2',
    name: 'FastAPI Task & Auth Service',
    type: 'GitHub Repository',
    relatedSkills: ['Python', 'Git & GitHub'],
    sourceOrIssuer: 'GitHub · aarav-dev/fastapi-auth',
    dateAdded: 'Nov 2026',
    status: 'Evidence attached',
    description: 'Async REST API with Pydantic v2 validation and JWT authentication.',
    technologies: ['Python', 'FastAPI', 'PostgreSQL'],
    url: 'https://github.com/aarav-dev/fastapi-auth',
  },
  {
    id: 'pe-3',
    name: 'Core Java & OOP Assessment',
    type: 'Assessment Result',
    relatedSkills: ['Java'],
    sourceOrIssuer: 'MentoAI Practice Checkpoint',
    dateAdded: 'Dec 2026',
    status: 'Assessment completed',
    score: '88%',
    description: 'Timed 20-question assessment covering collections, streams, and OOP.',
  },
  {
    id: 'pe-4',
    name: 'DSA Graphs & DP Checkpoint',
    type: 'Assessment Result',
    relatedSkills: ['Data Structures & Algorithms'],
    sourceOrIssuer: 'MentoAI Practice Checkpoint',
    dateAdded: 'Dec 2026',
    status: 'Assessment completed',
    score: '84%',
    description: 'Problem-solving assessment on shortest paths and dynamic programming.',
  },
  {
    id: 'pe-5',
    name: 'Python Programming Certificate',
    type: 'Certificate',
    relatedSkills: ['Python'],
    sourceOrIssuer: 'Coursera / University Extension',
    dateAdded: 'Oct 2026',
    status: 'Evidence attached',
    fileName: 'python-programming-cert.pdf',
    fileSize: '1.2 MB',
    description: 'Student-uploaded certificate PDF (awaiting independent issuer confirmation).',
  },
  {
    id: 'pe-6',
    name: 'Smart Campus Hackathon Finalist Pitch',
    type: 'Other',
    relatedSkills: ['Communication'],
    sourceOrIssuer: 'NIT Innovation Cell (Verified Jury)',
    dateAdded: 'Sep 2026',
    status: 'Independently verified',
    description: 'Confirmed by faculty jury for top-5 finalist presentation out of 68 teams.',
  },
];

export const MOCK_AI_SUGGESTIONS: AISkillSuggestion[] = [
  {
    id: 'ai-1',
    skillName: 'Object-Oriented Programming',
    category: 'Core Computer Science',
    sourceDocument: 'Python Programming Certificate',
    confidence: 92,
    explanation: 'Detected class design, inheritance, and polymorphism modules in your certificate.',
  },
  {
    id: 'ai-2',
    skillName: 'Problem Solving',
    category: 'Soft Skills',
    sourceDocument: 'Python Programming Certificate',
    confidence: 86,
    explanation: 'Suggested based on algorithmic coding assignments completed in the course.',
  },
  {
    id: 'ai-3',
    skillName: 'TypeScript',
    category: 'Programming Languages',
    sourceDocument: 'CampusFlow Event Portal',
    confidence: 94,
    explanation: 'Identified typed React components and interface definitions in your project.',
  },
];
