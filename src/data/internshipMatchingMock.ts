export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

export type EligibilityStatus =
  | 'Eligible'
  | 'Not Eligible'
  | 'Needs Confirmation'
  | 'Information Missing';

export type ApplicationStage =
  | 'None'
  | 'Interested'
  | 'Applied'
  | 'Assessment'
  | 'Interview'
  | 'Offer Received'
  | 'Rejected';

export interface StudentInternshipPreferences {
  interests: string[];
  preferredRoles: string[];
  preferredCity: string;
  preferredState: string;
  workModes: WorkMode[];
  degree: string;
  branch: string;
  academicYear: string;
  graduationYear: string;
  cgpa: string;
  experience: string;
  availableStart: string;
  durationPreference: string;
}

export interface InternshipListing {
  id: string;
  role: string;
  company: string;
  logoInitials: string;
  logoBg: string;
  location: string;
  workMode: WorkMode;
  domain: string;
  stipend: string;
  stipendAmount: number;
  duration: string;
  deadline: string;
  requiredSkills: string[];
  compatibilityScore: number; // Illustrative compatibility score, not selection probability
  listingSource: string;
  externalUrl: string;
  postedDate: string;
  lastUpdated: string;
  matchedRequirements: { skill: string; status: string }[];
  missingRequirements: string[];
  eligibilityChecks: {
    label: string;
    requirement: string;
    status: EligibilityStatus;
  }[];
  explanation: {
    confirmed: string;
    incomplete: string;
  };
  saved: boolean;
  savedDate?: string;
  applicationStage: ApplicationStage;
  applicationDate?: string;
  applicationUpdated?: string;
}

export interface SkillImprovementItem {
  id: string;
  skillName: string;
  relatedRoles: string;
  currentStatus: string;
  suggestedResource: string;
  addedToPlan: boolean;
}

export const ALL_INTERESTS = [
  'Web Development',
  'Artificial Intelligence',
  'Machine Learning',
  'Data Science',
  'App Development',
  'Cybersecurity',
  'UI/UX Design',
  'Cloud Computing',
];

export const ALL_ROLES = [
  'Frontend Developer Intern',
  'Backend Developer Intern',
  'Full Stack Developer Intern',
  'AI/ML Intern',
  'Data Analyst Intern',
  'Software Engineer Intern',
  'UI/UX Designer Intern',
];

export const INITIAL_PREFERENCES: StudentInternshipPreferences = {
  interests: ['Web Development', 'Artificial Intelligence', 'Cloud Computing'],
  preferredRoles: ['Frontend Developer Intern', 'Full Stack Developer Intern', 'AI/ML Intern'],
  preferredCity: 'Bengaluru',
  preferredState: 'Karnataka',
  workModes: ['Remote', 'Hybrid'],
  degree: 'B.Tech',
  branch: 'Computer Science & Engineering',
  academicYear: '3rd Year',
  graduationYear: '2027',
  cgpa: '8.74',
  experience: '2 Academic & Hackathon Projects',
  availableStart: 'May 2027',
  durationPreference: '3 Months',
};

export const INITIAL_INTERNSHIPS: InternshipListing[] = [
  {
    id: 'im-1',
    role: 'Frontend Developer Intern',
    company: 'TechNova',
    logoInitials: 'TN',
    logoBg: 'bg-[#007BA7]',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    domain: 'Web Development',
    stipend: '₹45,000 / mo',
    stipendAmount: 45000,
    duration: '3 Months',
    deadline: 'Dec 18, 2026',
    requiredSkills: ['React', 'JavaScript', 'HTML', 'CSS'],
    compatibilityScore: 88,
    listingSource: 'Sample Campus Board',
    externalUrl: 'https://example.com/internships/technova-frontend',
    postedDate: 'Dec 02, 2026',
    lastUpdated: '1 day ago',
    matchedRequirements: [
      { skill: 'React', status: 'Evidence attached' },
      { skill: 'JavaScript', status: 'Assessment completed' },
      { skill: 'HTML & CSS', status: 'Evidence attached' },
    ],
    missingRequirements: ['TypeScript', 'Testing with Jest', 'Basic accessibility knowledge'],
    eligibilityChecks: [
      { label: 'Degree Requirement', requirement: 'B.Tech / B.E.', status: 'Eligible' },
      { label: 'Academic Year', requirement: '3rd or Final Year', status: 'Eligible' },
      { label: 'Minimum CGPA', requirement: '7.5+ CGPA', status: 'Eligible' },
      { label: 'Graduation Year', requirement: '2027', status: 'Eligible' },
      { label: 'Location Eligibility', requirement: 'Bengaluru', status: 'Eligible' },
      { label: 'Work Mode Compatibility', requirement: 'Hybrid', status: 'Eligible' },
    ],
    explanation: {
      confirmed:
        'Your React, JavaScript, and HTML/CSS evidence aligns with your Frontend Developer Intern preference and Bengaluru Hybrid availability.',
      incomplete:
        'TypeScript and Jest testing are not yet verified in your Skill Passport.',
    },
    saved: true,
    savedDate: 'Dec 08, 2026',
    applicationStage: 'Applied',
    applicationDate: 'Dec 09, 2026',
    applicationUpdated: '2 days ago',
  },
  {
    id: 'im-2',
    role: 'AI/ML Intern',
    company: 'DataSphere',
    logoInitials: 'DS',
    logoBg: 'bg-[#FF4D8D]',
    location: 'Remote',
    workMode: 'Remote',
    domain: 'Artificial Intelligence',
    stipend: '₹50,000 / mo',
    stipendAmount: 50000,
    duration: '6 Months',
    deadline: 'Dec 24, 2026',
    requiredSkills: ['Python', 'Machine Learning', 'NumPy'],
    compatibilityScore: 76,
    listingSource: 'Illustrative Partner Feed',
    externalUrl: 'https://example.com/internships/datasphere-aiml',
    postedDate: 'Dec 04, 2026',
    lastUpdated: '2 days ago',
    matchedRequirements: [
      { skill: 'Python', status: 'Evidence attached' },
      { skill: 'Problem Solving', status: 'Assessment completed' },
    ],
    missingRequirements: ['Machine Learning', 'NumPy', 'Model Evaluation'],
    eligibilityChecks: [
      { label: 'Degree Requirement', requirement: 'B.Tech / M.Tech', status: 'Eligible' },
      { label: 'Academic Year', requirement: '3rd Year+', status: 'Eligible' },
      { label: 'Minimum CGPA', requirement: '8.0+ CGPA', status: 'Eligible' },
      { label: 'Graduation Year', requirement: '2027', status: 'Eligible' },
      { label: 'Location Eligibility', requirement: 'Remote', status: 'Eligible' },
      { label: 'Duration Alignment', requirement: '6 Months', status: 'Needs Confirmation' },
    ],
    explanation: {
      confirmed:
        'Matches your Python evidence and Artificial Intelligence interest with Remote work compatibility.',
      incomplete:
        'Your duration preference is 3 Months while this role requests 6 Months; Machine Learning & NumPy need proof.',
    },
    saved: true,
    savedDate: 'Dec 10, 2026',
    applicationStage: 'Assessment',
    applicationDate: 'Dec 10, 2026',
    applicationUpdated: '1 day ago',
  },
  {
    id: 'im-3',
    role: 'Full Stack Developer Intern',
    company: 'CodeCraft',
    logoInitials: 'CC',
    logoBg: 'bg-[#007BA7]',
    location: 'Hyderabad',
    workMode: 'On-site',
    domain: 'Web Development',
    stipend: '₹40,000 / mo',
    stipendAmount: 40000,
    duration: '3 Months',
    deadline: 'Dec 21, 2026',
    requiredSkills: ['React', 'Node.js', 'SQL'],
    compatibilityScore: 68,
    listingSource: 'Sample Campus Board',
    externalUrl: 'https://example.com/internships/codecraft-fullstack',
    postedDate: 'Dec 01, 2026',
    lastUpdated: '3 days ago',
    matchedRequirements: [
      { skill: 'React', status: 'Evidence attached' },
      { skill: 'SQL', status: 'Self-reported' },
    ],
    missingRequirements: ['Node.js', 'REST API Testing'],
    eligibilityChecks: [
      { label: 'Degree Requirement', requirement: 'B.Tech CS/IT', status: 'Eligible' },
      { label: 'Academic Year', requirement: '3rd Year', status: 'Eligible' },
      { label: 'Minimum CGPA', requirement: '7.5+ CGPA', status: 'Eligible' },
      { label: 'Graduation Year', requirement: '2027', status: 'Eligible' },
      { label: 'Location Eligibility', requirement: 'Hyderabad', status: 'Not Eligible' },
      { label: 'Work Mode Compatibility', requirement: 'On-site', status: 'Needs Confirmation' },
    ],
    explanation: {
      confirmed: 'Matches your Full Stack Developer Intern role preference and 3-Month duration.',
      incomplete:
        'SQL is currently Self-reported only, and On-site Hyderabad differs from your Bengaluru Remote/Hybrid preference.',
    },
    saved: false,
    applicationStage: 'None',
  },
  {
    id: 'im-4',
    role: 'Data Analyst Intern',
    company: 'InsightWorks',
    logoInitials: 'IW',
    logoBg: 'bg-[#FF4D8D]',
    location: 'Remote',
    workMode: 'Remote',
    domain: 'Data Science',
    stipend: '₹35,000 / mo',
    stipendAmount: 35000,
    duration: '3 Months',
    deadline: 'Dec 28, 2026',
    requiredSkills: ['Python', 'SQL', 'Data Visualization'],
    compatibilityScore: 82,
    listingSource: 'Illustrative Partner Feed',
    externalUrl: 'https://example.com/internships/insightworks-data',
    postedDate: 'Dec 05, 2026',
    lastUpdated: 'Today',
    matchedRequirements: [
      { skill: 'Python', status: 'Evidence attached' },
      { skill: 'SQL', status: 'Self-reported' },
    ],
    missingRequirements: ['Data Visualization (Tableau / PowerBI)'],
    eligibilityChecks: [
      { label: 'Degree Requirement', requirement: 'Any STEM Degree', status: 'Eligible' },
      { label: 'Academic Year', requirement: '3rd or Final Year', status: 'Eligible' },
      { label: 'Minimum CGPA', requirement: '7.0+ CGPA', status: 'Eligible' },
      { label: 'Graduation Year', requirement: '2027', status: 'Eligible' },
      { label: 'Location Eligibility', requirement: 'Remote', status: 'Eligible' },
      { label: 'Portfolio Link', requirement: 'Optional', status: 'Information Missing' },
    ],
    explanation: {
      confirmed: 'Strong Python foundation with Remote 3-Month schedule alignment.',
      incomplete: 'Verifying SQL via an assessment and adding a Data Visualization project will strengthen your match.',
    },
    saved: true,
    savedDate: 'Dec 11, 2026',
    applicationStage: 'Interview',
    applicationDate: 'Dec 06, 2026',
    applicationUpdated: 'Today',
  },
  {
    id: 'im-5',
    role: 'Cloud & Backend Intern',
    company: 'NimbusStack',
    logoInitials: 'NS',
    logoBg: 'bg-[#007BA7]',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    domain: 'Cloud Computing',
    stipend: '₹55,000 / mo',
    stipendAmount: 55000,
    duration: '6 Months',
    deadline: 'Jan 05, 2027',
    requiredSkills: ['Python', 'Docker', 'SQL'],
    compatibilityScore: 74,
    listingSource: 'Sample Campus Board',
    externalUrl: 'https://example.com/internships/nimbus-cloud',
    postedDate: 'Dec 06, 2026',
    lastUpdated: '2 days ago',
    matchedRequirements: [{ skill: 'Python', status: 'Evidence attached' }],
    missingRequirements: ['Docker', 'CI/CD Pipelines'],
    eligibilityChecks: [
      { label: 'Degree Requirement', requirement: 'B.Tech CS', status: 'Eligible' },
      { label: 'Academic Year', requirement: '3rd Year', status: 'Eligible' },
      { label: 'Minimum CGPA', requirement: '8.0+ CGPA', status: 'Eligible' },
      { label: 'Graduation Year', requirement: '2027', status: 'Eligible' },
      { label: 'Location Eligibility', requirement: 'Bengaluru', status: 'Eligible' },
      { label: 'Work Mode Compatibility', requirement: 'Hybrid', status: 'Eligible' },
    ],
    explanation: {
      confirmed: 'Matches your Cloud Computing interest, Bengaluru Hybrid preference, and CGPA.',
      incomplete: 'Docker and CI/CD Pipelines are missing from your verified Skill Passport.',
    },
    saved: false,
    applicationStage: 'None',
  },
];

export const INITIAL_IMPROVEMENT_SUGGESTIONS: SkillImprovementItem[] = [
  {
    id: 'imp-1',
    skillName: 'TypeScript',
    relatedRoles: 'Frontend & Full Stack Developer Intern',
    currentStatus: 'Self-reported',
    suggestedResource: 'TypeScript Handbook & React Generics Lab',
    addedToPlan: false,
  },
  {
    id: 'imp-2',
    skillName: 'Machine Learning',
    relatedRoles: 'AI/ML Intern',
    currentStatus: 'Not in Passport',
    suggestedResource: 'Scikit-Learn & Supervised Modeling Mini-Project',
    addedToPlan: false,
  },
  {
    id: 'imp-3',
    skillName: 'SQL',
    relatedRoles: 'Data Analyst & Full Stack Intern',
    currentStatus: 'Self-reported',
    suggestedResource: 'PostgreSQL Query Tuning Assessment',
    addedToPlan: false,
  },
];
