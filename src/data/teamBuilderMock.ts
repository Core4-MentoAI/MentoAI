export type ProjectType =
  | 'Hackathon'
  | 'College Project'
  | 'Research'
  | 'Startup Idea'
  | 'Personal Project';

export type CollaborationMode = 'Remote' | 'Hybrid' | 'On-site';

export type RoleOption =
  | 'Frontend Developer'
  | 'Backend Developer'
  | 'Full Stack Developer'
  | 'AI/ML Engineer'
  | 'Data Scientist'
  | 'UI/UX Designer'
  | 'Database Developer'
  | 'Cloud / DevOps Engineer'
  | 'Researcher'
  | 'Content / Documentation Lead';

export interface ProjectRoleRequirement {
  id: string;
  role: RoleOption | string;
  requiredCount: number;
  filledCount: number;
  skills: string[];
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced';
  responsibilities: string;
  mandatory: boolean;
}

export interface ConfirmedMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  skills: string[];
  contribution: string;
  joinedDate: string;
}

export interface TeamProject {
  id: string;
  name: string;
  shortDescription: string;
  category: string;
  type: ProjectType;
  problemStatement: string;
  duration: string;
  startDate: string;
  deadline: string;
  status: 'Active' | 'Draft' | 'Completed';
  collaborationMode: CollaborationMode;
  location: string;
  weeklyCommitment: string;
  requiredRoles: ProjectRoleRequirement[];
  members: ConfirmedMember[];
}

export interface RecommendedStudent {
  id: string;
  name: string;
  initials: string;
  college: string;
  yearAndBranch: string;
  primarySkills: string[];
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced';
  interests: string[];
  preferredRole: string;
  availability: string;
  experience: string;
  collaborationMode: CollaborationMode;
  domain: string;
  compatibilityScore: number; // Illustrative estimate of project fit
  matchBreakdown: {
    requiredSkill: number;
    interest: number;
    availability: number;
    experience: number;
    role: number;
  };
  whyRecommended: string;
  contributionToTeam: {
    fillsRole: string;
    contributesSkills: string[];
    alreadyCovered: string[];
    remainingGaps: string[];
  };
  saved: boolean;
  savedDate?: string;
  connectionStatus: 'None' | 'Requested' | 'Connected' | 'Declined';
}

export interface IncomingInvitation {
  id: string;
  projectName: string;
  teamCreator: string;
  requestedRole: string;
  shortDescription: string;
  dateReceived: string;
  status: 'Pending' | 'Accepted' | 'Declined';
}

export interface PrivacySettings {
  availableForDiscovery: boolean;
  showSkills: boolean;
  showInterests: boolean;
  showAvailability: boolean;
}

export const PREDEFINED_ROLES: RoleOption[] = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'AI/ML Engineer',
  'Data Scientist',
  'UI/UX Designer',
  'Database Developer',
  'Cloud / DevOps Engineer',
  'Researcher',
  'Content / Documentation Lead',
];

export const INITIAL_TEAM_PROJECTS: TeamProject[] = [
  {
    id: 'tp-1',
    name: 'CampusPulse AI',
    shortDescription: 'AI-assisted study group & campus hackathon coordinator.',
    category: 'EdTech & AI',
    type: 'Hackathon',
    problemStatement: 'Students struggle to coordinate study sessions and verify project roles.',
    duration: '6 Weeks',
    startDate: 'Dec 15, 2026',
    deadline: 'Jan 25, 2027',
    status: 'Active',
    collaborationMode: 'Hybrid',
    location: 'Bengaluru',
    weeklyCommitment: '10 hours/week',
    requiredRoles: [
      {
        id: 'r-1',
        role: 'Frontend Developer',
        requiredCount: 1,
        filledCount: 1,
        skills: ['React', 'TypeScript', 'Tailwind CSS'],
        proficiency: 'Intermediate',
        responsibilities: 'Build responsive dashboard and team UI',
        mandatory: true,
      },
      {
        id: 'r-2',
        role: 'Backend Developer',
        requiredCount: 1,
        filledCount: 0,
        skills: ['Python', 'FastAPI', 'PostgreSQL'],
        proficiency: 'Intermediate',
        responsibilities: 'Design REST APIs and auth endpoints',
        mandatory: true,
      },
      {
        id: 'r-3',
        role: 'AI/ML Engineer',
        requiredCount: 1,
        filledCount: 0,
        skills: ['Python', 'Machine Learning', 'TensorFlow'],
        proficiency: 'Intermediate',
        responsibilities: 'Build recommendation & study summary prototype',
        mandatory: true,
      },
      {
        id: 'r-4',
        role: 'UI/UX Designer',
        requiredCount: 1,
        filledCount: 1,
        skills: ['Figma', 'Wireframing', 'Prototyping'],
        proficiency: 'Intermediate',
        responsibilities: 'Design user flows and component tokens',
        mandatory: false,
      },
    ],
    members: [
      {
        id: 'm-1',
        name: 'You (Project Lead)',
        initials: 'YO',
        role: 'Frontend Developer',
        skills: ['React', 'TypeScript', 'Tailwind CSS'],
        contribution: 'Architecture & Frontend UI',
        joinedDate: 'Dec 01, 2026',
      },
      {
        id: 'm-2',
        name: 'Kabir Patel',
        initials: 'KP',
        role: 'UI/UX Designer',
        skills: ['Figma', 'Wireframing', 'Prototyping'],
        contribution: 'Design System & Prototypes',
        joinedDate: 'Dec 04, 2026',
      },
    ],
  },
  {
    id: 'tp-2',
    name: 'EcoRoute Transit',
    shortDescription: 'Accessible campus shuttle & carpool tracker.',
    category: 'Smart Campus',
    type: 'College Project',
    problemStatement: 'Reduce wait times and improve accessibility for campus commuters.',
    duration: '8 Weeks',
    startDate: 'Jan 05, 2027',
    deadline: 'Feb 28, 2027',
    status: 'Active',
    collaborationMode: 'Remote',
    location: 'Remote',
    weeklyCommitment: '8 hours/week',
    requiredRoles: [
      {
        id: 'r-5',
        role: 'Full Stack Developer',
        requiredCount: 1,
        filledCount: 1,
        skills: ['React', 'Node.js', 'SQL'],
        proficiency: 'Intermediate',
        responsibilities: 'Core web app and live map',
        mandatory: true,
      },
      {
        id: 'r-6',
        role: 'Cloud / DevOps Engineer',
        requiredCount: 1,
        filledCount: 0,
        skills: ['Docker', 'CI/CD'],
        proficiency: 'Beginner',
        responsibilities: 'Containerize and deploy staging environment',
        mandatory: false,
      },
    ],
    members: [
      {
        id: 'm-3',
        name: 'You (Project Lead)',
        initials: 'YO',
        role: 'Full Stack Developer',
        skills: ['React', 'Node.js', 'SQL'],
        contribution: 'Core Web App',
        joinedDate: 'Dec 06, 2026',
      },
    ],
  },
  {
    id: 'tp-3',
    name: 'OpenSyllabus Digest',
    shortDescription: 'Structured revision planner for semester exams.',
    category: 'Education',
    type: 'Personal Project',
    problemStatement: 'Turn messy syllabus PDFs into weekly study checklists.',
    duration: '4 Weeks',
    startDate: 'Jan 15, 2027',
    deadline: 'Feb 12, 2027',
    status: 'Draft',
    collaborationMode: 'Remote',
    location: 'Remote',
    weeklyCommitment: '6 hours/week',
    requiredRoles: [
      {
        id: 'r-7',
        role: 'Backend Developer',
        requiredCount: 1,
        filledCount: 0,
        skills: ['Python', 'SQL'],
        proficiency: 'Beginner',
        responsibilities: 'API & PDF parser',
        mandatory: true,
      },
      {
        id: 'r-8',
        role: 'Content / Documentation Lead',
        requiredCount: 1,
        filledCount: 0,
        skills: ['Technical Writing', 'Markdown'],
        proficiency: 'Beginner',
        responsibilities: 'Docs & user guides',
        mandatory: false,
      },
    ],
    members: [],
  },
];

export const INITIAL_RECOMMENDED_STUDENTS: RecommendedStudent[] = [
  {
    id: 'st-1',
    name: 'Aarav Sharma',
    initials: 'AS',
    college: 'NIT Trichy',
    yearAndBranch: '3rd Year · CSE',
    primarySkills: ['Python', 'Machine Learning', 'TensorFlow'],
    proficiency: 'Intermediate',
    interests: ['AI', 'Data Science'],
    preferredRole: 'AI/ML Engineer',
    availability: '10 hours/week',
    experience: '2 ML hackathon prototypes',
    collaborationMode: 'Hybrid',
    domain: 'EdTech & AI',
    compatibilityScore: 91,
    matchBreakdown: {
      requiredSkill: 94,
      interest: 90,
      availability: 95,
      experience: 85,
      role: 92,
    },
    whyRecommended:
      'Aarav is recommended because CampusPulse AI needs an AI/ML Engineer. He has hands-on experience with Python, Machine Learning, and TensorFlow, his AI interest aligns with your EdTech & AI domain, and his 10 hours/week availability matches your expected commitment.',
    contributionToTeam: {
      fillsRole: 'AI/ML Engineer',
      contributesSkills: ['Python', 'Machine Learning', 'TensorFlow'],
      alreadyCovered: ['Git'],
      remainingGaps: ['Backend Developer (FastAPI & PostgreSQL)'],
    },
    saved: true,
    savedDate: 'Dec 10, 2026',
    connectionStatus: 'None',
  },
  {
    id: 'st-2',
    name: 'Riya Das',
    initials: 'RD',
    college: 'IIIT Hyderabad',
    yearAndBranch: '3rd Year · IT',
    primarySkills: ['React', 'JavaScript', 'Tailwind CSS'],
    proficiency: 'Intermediate',
    interests: ['Web Development', 'UI Design'],
    preferredRole: 'Frontend Developer',
    availability: '8 hours/week',
    experience: '3 campus web portals',
    collaborationMode: 'Remote',
    domain: 'Web Development',
    compatibilityScore: 84,
    matchBreakdown: {
      requiredSkill: 88,
      interest: 86,
      availability: 82,
      experience: 80,
      role: 85,
    },
    whyRecommended:
      'Riya is recommended for her strong React, JavaScript, and Tailwind CSS background. Note that your Frontend Developer role is already filled on CampusPulse AI, so she is best suited for additional frontend bandwidth or a new project.',
    contributionToTeam: {
      fillsRole: 'Frontend Developer',
      contributesSkills: ['JavaScript'],
      alreadyCovered: ['React', 'Tailwind CSS'],
      remainingGaps: ['Backend Developer', 'AI/ML Engineer'],
    },
    saved: false,
    connectionStatus: 'None',
  },
  {
    id: 'st-3',
    name: 'Kabir Patel',
    initials: 'KP',
    college: 'DTU Delhi',
    yearAndBranch: '2nd Year · Design + CS',
    primarySkills: ['Figma', 'Wireframing', 'Prototyping'],
    proficiency: 'Intermediate',
    interests: ['UI/UX', 'Product Design'],
    preferredRole: 'UI/UX Designer',
    availability: '12 hours/week',
    experience: '4 design sprint prototypes',
    collaborationMode: 'Hybrid',
    domain: 'EdTech & AI',
    compatibilityScore: 87,
    matchBreakdown: {
      requiredSkill: 90,
      interest: 88,
      availability: 92,
      experience: 82,
      role: 85,
    },
    whyRecommended:
      'Kabir brings Figma, Wireframing, and Prototyping skills with 12 hours/week availability, ideal for product design and user testing.',
    contributionToTeam: {
      fillsRole: 'UI/UX Designer',
      contributesSkills: ['Figma', 'Wireframing', 'Prototyping'],
      alreadyCovered: ['UI/UX'],
      remainingGaps: ['Backend Developer', 'AI/ML Engineer'],
    },
    saved: true,
    savedDate: 'Dec 09, 2026',
    connectionStatus: 'Connected',
  },
  {
    id: 'st-4',
    name: 'Meera Iyer',
    initials: 'MI',
    college: 'NIT Surathkal',
    yearAndBranch: '4th Year · CSE',
    primarySkills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    proficiency: 'Advanced',
    interests: ['Backend Systems', 'Cloud'],
    preferredRole: 'Backend Developer',
    availability: '10 hours/week',
    experience: 'Maintains campus Kubernetes club',
    collaborationMode: 'Remote',
    domain: 'Smart Campus',
    compatibilityScore: 93,
    matchBreakdown: {
      requiredSkill: 96,
      interest: 88,
      availability: 95,
      experience: 92,
      role: 95,
    },
    whyRecommended:
      'Meera is recommended because your projects need a Backend Developer and Cloud/DevOps Engineer. She brings Python, FastAPI, PostgreSQL, and Docker—covering multiple open technical gaps at once.',
    contributionToTeam: {
      fillsRole: 'Backend Developer',
      contributesSkills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
      alreadyCovered: [],
      remainingGaps: ['AI/ML Engineer'],
    },
    saved: false,
    connectionStatus: 'None',
  },
];

export const INITIAL_INVITATIONS: IncomingInvitation[] = [
  {
    id: 'inv-1',
    projectName: 'FinLit Student Buddy',
    teamCreator: 'Ananya Verma',
    requestedRole: 'Frontend Developer',
    shortDescription: 'Building a budgeting and scholarship tracker for college freshmen.',
    dateReceived: 'Dec 10, 2026',
    status: 'Pending',
  },
  {
    id: 'inv-2',
    projectName: 'LabSync Scheduler',
    teamCreator: 'Rohan Kulkarni',
    requestedRole: 'Full Stack Developer',
    shortDescription: 'Automating lab equipment bookings across engineering departments.',
    dateReceived: 'Dec 11, 2026',
    status: 'Pending',
  },
  {
    id: 'inv-3',
    projectName: 'CodeMentor Peer Hub',
    teamCreator: 'Siddharth Rao',
    requestedRole: 'Frontend Developer',
    shortDescription: 'Peer code-review platform for first-year programming courses.',
    dateReceived: 'Dec 08, 2026',
    status: 'Pending',
  },
  {
    id: 'inv-4',
    projectName: 'GreenCampus Audit',
    teamCreator: 'Neha Joshi',
    requestedRole: 'UI/UX Designer',
    shortDescription: 'Energy usage dashboard for university hostels.',
    dateReceived: 'Dec 07, 2026',
    status: 'Pending',
  },
];
