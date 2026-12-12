export interface AssessmentQuestion {
  id: string;
  question: string;
  options: { id: string; label: string; tag: string }[];
}

export interface CareerPathItem {
  id: string;
  title: string;
  domain: string;
  description: string;
  requiredSkills: string[];
  responsibilities: string[];
  entryQualifications: string[];
  careerGrowth: string[];
  tools: string[];
  learningRequirements: string;
  lastUpdated: string;
  sourceLabel: string;
}

export interface SkillGapEntry {
  skill: string;
  currentLevel: number;
  targetLevel: number;
  status: 'Matched' | 'Needs Improvement' | 'Needs Development' | 'Not Assessed' | 'Missing';
  verificationStatus:
    | 'Self-reported'
    | 'Evidence attached'
    | 'Assessment completed'
    | 'Independently verified'
    | 'Not added';
  evidence?: string;
  priority?: 'High' | 'Medium' | 'Low';
  suggestedAction?: string;
}

export interface RoadmapStage {
  id: string;
  stage: string;
  title: string;
  topics: string[];
  objective: string;
  recommendedProject: string;
  completed: boolean;
}

export interface InterviewQuestionItem {
  id: string;
  role: string;
  type: 'Technical' | 'HR' | 'Behavioral';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  sampleFeedback: {
    relevance: string;
    coveredConcepts: string[];
    improvements: string[];
    suggestedPoints: string[];
  };
}

export interface SavedCareerGoal {
  id: string;
  careerId: string;
  title: string;
  targetRole: string;
  preparationProgress: number;
  skillsRemaining: number;
  roadmapCompletion: number;
  lastUpdated: string;
  isPrimary: boolean;
}

export const CAREER_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'aq-1',
    question: 'Which technology domain excites you the most?',
    options: [
      { id: 'web', label: 'Web Development', tag: 'frontend' },
      { id: 'ai', label: 'Artificial Intelligence & Data', tag: 'aiml' },
      { id: 'cyber', label: 'Cybersecurity & Cloud', tag: 'cloud' },
      { id: 'design', label: 'UI/UX & Product Design', tag: 'uiux' },
    ],
  },
  {
    id: 'aq-2',
    question: 'Which activity do you enjoy most when working on a project?',
    options: [
      { id: 'build-ui', label: 'Designing & building interactive interfaces', tag: 'frontend' },
      { id: 'data', label: 'Analyzing patterns & building models', tag: 'aiml' },
      { id: 'problem', label: 'Architecting systems & solving logic puzzles', tag: 'backend' },
      { id: 'comm', label: 'Researching user needs & prototyping', tag: 'uiux' },
    ],
  },
  {
    id: 'aq-3',
    question: 'What is your preferred working style?',
    options: [
      { id: 'team', label: 'Collaborative cross-functional teamwork', tag: 'fullstack' },
      { id: 'creative', label: 'Creative visual exploration', tag: 'uiux' },
      { id: 'research', label: 'Deep technical research & experimentation', tag: 'aiml' },
      { id: 'indiv', label: 'Focused individual deep-work execution', tag: 'backend' },
    ],
  },
  {
    id: 'aq-4',
    question: 'Which technical skill area are you most comfortable with right now?',
    options: [
      { id: 'htmlcss', label: 'HTML, CSS, JavaScript & React', tag: 'frontend' },
      { id: 'python', label: 'Python, SQL & Data Libraries', tag: 'aiml' },
      { id: 'apis', label: 'APIs, Databases & Server Logic', tag: 'backend' },
      { id: 'figma', label: 'Wireframing, Figma & Accessibility', tag: 'uiux' },
    ],
  },
  {
    id: 'aq-5',
    question: 'What kind of career outcome are you targeting first?',
    options: [
      { id: 'product', label: 'Product Engineering Internship', tag: 'fullstack' },
      { id: 'data-role', label: 'Data / AI Research Internship', tag: 'aiml' },
      { id: 'sec-cloud', label: 'Cloud / Infrastructure Engineering', tag: 'cloud' },
      { id: 'design-role', label: 'UI/UX Design Internship', tag: 'uiux' },
    ],
  },
];

export const CAREER_PATHS: CareerPathItem[] = [
  {
    id: 'frontend',
    title: 'Frontend Developer',
    domain: 'Web Development',
    description:
      'Build responsive, accessible, and fast user interfaces for modern web applications using React, TypeScript, and CSS systems.',
    requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Git', 'Responsive Design'],
    responsibilities: [
      'Translate design wireframes into responsive, accessible React components.',
      'Integrate REST APIs and manage application state cleanly.',
      'Optimize frontend performance, loading speed, and cross-browser support.',
    ],
    entryQualifications: [
      'Portfolio of 2–3 responsive web projects.',
      'Solid grasp of HTML, CSS, JavaScript fundamentals, and Git.',
      'Familiarity with React components, hooks, and API consumption.',
    ],
    careerGrowth: [
      'Junior Frontend Engineer → Senior Frontend Engineer',
      'Design Systems Lead / Staff UI Engineer',
      'Transition to Full Stack or Product Engineering',
    ],
    tools: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Git & GitHub', 'Chrome DevTools'],
    learningRequirements: '10–14 weeks of consistent frontend & React project practice.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
  {
    id: 'backend',
    title: 'Backend Developer',
    domain: 'Systems & APIs',
    description:
      'Design scalable APIs, authentication systems, and relational databases powering reliable web and mobile platforms.',
    requiredSkills: ['Python', 'Node.js', 'REST APIs', 'SQL', 'Authentication', 'Git', 'Docker'],
    responsibilities: [
      'Architect clean REST or GraphQL API endpoints with input validation.',
      'Model relational database schemas and optimize query performance.',
      'Implement secure authentication, logging, and error handling.',
    ],
    entryQualifications: [
      'Experience building CRUD APIs in Python (FastAPI/Django) or Node.js.',
      'Understanding of SQL tables, joins, and indexing basics.',
    ],
    careerGrowth: [
      'Junior Backend Engineer → Senior Backend Engineer',
      'Distributed Systems Architect / Engineering Lead',
    ],
    tools: ['FastAPI', 'PostgreSQL', 'Docker', 'Postman', 'Git', 'Redis'],
    learningRequirements: '12–16 weeks focusing on APIs, databases, and deployment.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
  {
    id: 'fullstack',
    title: 'Full Stack Developer',
    domain: 'Web Development',
    description:
      'Own end-to-end product features spanning frontend interfaces, backend APIs, database modeling, and cloud deployment.',
    requiredSkills: ['React', 'TypeScript', 'Python', 'REST APIs', 'SQL', 'Git', 'Docker'],
    responsibilities: [
      'Ship complete features from UI components down to database queries.',
      'Coordinate API contracts between client and server layers.',
      'Debug issues across the full application stack.',
    ],
    entryQualifications: [
      'At least one deployed end-to-end project with database persistence.',
      'Working knowledge of both frontend frameworks and backend APIs.',
    ],
    careerGrowth: [
      'Full Stack Engineer → Product Engineering Lead',
      'Technical Founder / Solutions Architect',
    ],
    tools: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Docker', 'GitHub Actions'],
    learningRequirements: '14–18 weeks combining frontend, API, and database projects.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
  {
    id: 'swe',
    title: 'Software Engineer',
    domain: 'Core Engineering',
    description:
      'Solve broad computing problems by writing maintainable, tested software across application services and core tooling.',
    requiredSkills: ['Data Structures', 'Algorithms', 'Python', 'Java', 'Git', 'Testing', 'SQL'],
    responsibilities: [
      'Design, implement, and review clean software modules.',
      'Write unit and integration tests for reliability.',
      'Collaborate in agile sprints and technical design reviews.',
    ],
    entryQualifications: [
      'Strong foundation in data structures, algorithms, and OOP.',
      'Completed academic or open-source coding projects.',
    ],
    careerGrowth: ['SDE-1 → SDE-2 → Senior Engineer → Staff Engineer'],
    tools: ['Git', 'VS Code', 'Linux CLI', 'Docker', 'SQL', 'CI/CD'],
    learningRequirements: 'Consistent DSA practice alongside applied engineering projects.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
  {
    id: 'aiml',
    title: 'AI/ML Engineer',
    domain: 'Artificial Intelligence',
    description:
      'Build, train, evaluate, and deploy applied machine learning models and intelligent student/enterprise workflows.',
    requiredSkills: ['Python', 'Machine Learning', 'NumPy', 'Pandas', 'PyTorch', 'SQL', 'APIs'],
    responsibilities: [
      'Prepare clean datasets and run reproducible training experiments.',
      'Evaluate model accuracy, bias, and failure cases.',
      'Serve inference models behind scalable Python APIs.',
    ],
    entryQualifications: [
      'Solid Python and foundational statistics/linear algebra.',
      '1–2 documented ML or NLP mini-projects with clear evaluation metrics.',
    ],
    careerGrowth: ['ML Engineer → Applied Scientist → AI Architect'],
    tools: ['Python', 'NumPy', 'Scikit-Learn', 'PyTorch', 'Jupyter', 'FastAPI'],
    learningRequirements: '14–20 weeks across Python data workflows and ML modeling.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    domain: 'Data Science',
    description:
      'Transform raw operational and user data into actionable dashboards, insights, and clear stakeholder recommendations.',
    requiredSkills: ['SQL', 'Python', 'Excel', 'Data Visualization', 'Statistics', 'Communication'],
    responsibilities: [
      'Query and clean datasets to answer business questions.',
      'Build interactive dashboards and executive summaries.',
      'Identify trends, anomalies, and key performance drivers.',
    ],
    entryQualifications: [
      'Strong SQL querying and spreadsheet modeling comfort.',
      'Portfolio of 2 analysis case studies with visualizations.',
    ],
    careerGrowth: ['Data Analyst → Senior Analyst → Analytics Lead / Data Scientist'],
    tools: ['SQL', 'Python', 'Pandas', 'Power BI / Tableau', 'Excel'],
    learningRequirements: '8–12 weeks practicing SQL, data cleaning, and storytelling.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    domain: 'Data Science',
    description:
      'Combine statistics, experimentation, and machine learning to model complex phenomena and forecast outcomes.',
    requiredSkills: ['Python', 'Statistics', 'SQL', 'Machine Learning', 'Data Visualization', 'Pandas'],
    responsibilities: [
      'Formulate hypotheses and design statistically sound experiments.',
      'Develop predictive models and validate them rigorously.',
      'Communicate findings clearly to technical and non-technical teams.',
    ],
    entryQualifications: [
      'Strong foundation in probability, statistics, SQL, and Python.',
      'End-to-end modeling project from raw data to evaluation.',
    ],
    careerGrowth: ['Junior Data Scientist → Senior Data Scientist → Lead Scientist'],
    tools: ['Python', 'Pandas', 'Scikit-Learn', 'SQL', 'Jupyter'],
    learningRequirements: '14–18 weeks across statistics, SQL, and applied ML.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
  {
    id: 'cyber',
    title: 'Cybersecurity Analyst',
    domain: 'Cybersecurity',
    description:
      'Protect networks, cloud workloads, and applications through monitoring, vulnerability assessment, and incident response.',
    requiredSkills: ['Networking', 'Linux', 'Security Basics', 'Python', 'Log Analysis', 'IAM'],
    responsibilities: [
      'Monitor security alerts and investigate suspicious activity.',
      'Conduct vulnerability scans and assist in remediation.',
      'Document security policies and best practices.',
    ],
    entryQualifications: [
      'Understanding of TCP/IP, HTTP, Linux CLI, and OWASP basics.',
      'Hands-on lab practice (e.g., CTFs or home security labs).',
    ],
    careerGrowth: ['SOC Analyst → Security Engineer → Cloud Security Architect'],
    tools: ['Wireshark', 'Linux', 'Nmap', 'OWASP ZAP', 'SIEM Tools'],
    learningRequirements: '12–16 weeks covering networking, Linux, and web security.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
  {
    id: 'cloud',
    title: 'Cloud Engineer',
    domain: 'Cloud Computing',
    description:
      'Automate infrastructure, CI/CD pipelines, container orchestration, and observability across modern cloud platforms.',
    requiredSkills: ['Linux', 'Docker', 'CI/CD', 'Networking', 'Git', 'Cloud Fundamentals'],
    responsibilities: [
      'Containerize applications and maintain deployment pipelines.',
      'Monitor uptime, logs, and infrastructure cost efficiency.',
      'Apply least-privilege IAM and backup standards.',
    ],
    entryQualifications: [
      'Comfort with Linux command line, Git, and Docker basics.',
      'Deployed sample service using automated CI/CD checks.',
    ],
    careerGrowth: ['Junior Cloud Engineer → DevOps / SRE → Platform Architect'],
    tools: ['Docker', 'GitHub Actions', 'Linux', 'Terraform', 'AWS / GCP Basics'],
    learningRequirements: '12–14 weeks of hands-on Linux, Docker, and cloud labs.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
  {
    id: 'uiux',
    title: 'UI/UX Designer',
    domain: 'Design',
    description:
      'Craft intuitive, accessible digital experiences through user research, wireframing, interactive prototyping, and design systems.',
    requiredSkills: ['Figma', 'Wireframing', 'Prototyping', 'User Research', 'Accessibility', 'UI Systems'],
    responsibilities: [
      'Conduct user interviews and synthesize usability findings.',
      'Create wireframes, prototypes, and reusable design tokens.',
      'Collaborate closely with frontend developers during handoff.',
    ],
    entryQualifications: [
      'Portfolio featuring 2–3 structured UX case studies.',
      'Proficiency with Figma components and responsive layouts.',
    ],
    careerGrowth: ['Product Designer → Senior Designer → Design Lead'],
    tools: ['Figma', 'FigJam', 'Notion', 'Maze / Usability Testing'],
    learningRequirements: '10–12 weeks building real case studies and prototypes.',
    lastUpdated: 'Dec 2026',
    sourceLabel: 'Illustrative MentoAI Career Guide',
  },
];

export const FRONTEND_SKILL_GAP: SkillGapEntry[] = [
  {
    skill: 'HTML',
    currentLevel: 90,
    targetLevel: 85,
    status: 'Matched',
    verificationStatus: 'Evidence attached',
    evidence: 'CampusFlow Event Portal',
  },
  {
    skill: 'CSS',
    currentLevel: 85,
    targetLevel: 85,
    status: 'Matched',
    verificationStatus: 'Evidence attached',
    evidence: 'Tailwind UI Design Tokens Kit',
  },
  {
    skill: 'Git',
    currentLevel: 86,
    targetLevel: 80,
    status: 'Matched',
    verificationStatus: 'Independently verified',
    evidence: 'University Open-Source Maintainer Record',
  },
  {
    skill: 'JavaScript',
    currentLevel: 68,
    targetLevel: 85,
    status: 'Needs Improvement',
    verificationStatus: 'Assessment completed',
    evidence: 'JS Checkpoint (68%)',
    priority: 'High',
    suggestedAction: 'Practice async/await, closures, and array transformations.',
  },
  {
    skill: 'React',
    currentLevel: 62,
    targetLevel: 85,
    status: 'Needs Development',
    verificationStatus: 'Evidence attached',
    evidence: 'CampusFlow Event Portal',
    priority: 'High',
    suggestedAction: 'Build custom hooks and state-driven multi-step forms.',
  },
  {
    skill: 'Responsive Design',
    currentLevel: 55,
    targetLevel: 80,
    status: 'Needs Improvement',
    verificationStatus: 'Self-reported',
    priority: 'Medium',
    suggestedAction: 'Complete mobile-first CSS Grid & accessibility lab.',
  },
  {
    skill: 'Testing (Jest / Vitest)',
    currentLevel: 0,
    targetLevel: 65,
    status: 'Missing',
    verificationStatus: 'Not added',
    priority: 'Low',
    suggestedAction: 'Add unit tests for 3 React components.',
  },
];

export const INITIAL_ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: 'st-1',
    stage: 'Stage 1',
    title: 'Fundamentals',
    topics: ['HTML', 'CSS', 'JavaScript', 'Basic programming concepts'],
    objective: 'Build semantic, accessible markup and confident JavaScript logic.',
    recommendedProject: 'Personal Responsive Resume & Portfolio Page',
    completed: true,
  },
  {
    id: 'st-2',
    stage: 'Stage 2',
    title: 'Frontend Development',
    topics: ['React', 'Components and Hooks', 'State Management', 'API Integration'],
    objective: 'Create dynamic, modular React apps consuming REST endpoints.',
    recommendedProject: 'Interactive Student Study Planner connected to mock API',
    completed: false,
  },
  {
    id: 'st-3',
    stage: 'Stage 3',
    title: 'Development Tools',
    topics: ['Git and GitHub', 'Responsive Design', 'Debugging', 'Deployment'],
    objective: 'Ship clean, debugged, mobile-friendly builds with version control.',
    recommendedProject: 'CI-checked deployment on Vercel or Netlify',
    completed: false,
  },
  {
    id: 'st-4',
    stage: 'Stage 4',
    title: 'Practical Experience',
    topics: [
      'Build personal projects',
      'Create a portfolio',
      'Contribute to open-source projects',
      'Practice coding challenges',
    ],
    objective: 'Turn theory into verifiable Skill Passport evidence.',
    recommendedProject: 'Submit 2 pull requests to a student open-source repository',
    completed: false,
  },
  {
    id: 'st-5',
    stage: 'Stage 5',
    title: 'Career Preparation',
    topics: [
      'Resume preparation',
      'Portfolio review',
      'Interview practice',
      'Internship applications',
    ],
    objective: 'Present your verified capabilities clearly to hiring teams.',
    recommendedProject: 'Complete 3 mock frontend interviews & finalize resume',
    completed: false,
  },
];

export const RESUME_CHECKLIST_INITIAL = [
  { id: 'rc-1', label: 'Education details & CGPA', done: true },
  { id: 'rc-2', label: 'Technical skills grouped by domain', done: true },
  { id: 'rc-3', label: 'Projects with live/GitHub links', done: true },
  { id: 'rc-4', label: 'Evidence-backed certifications', done: false },
  { id: 'rc-5', label: 'Internship or hackathon experience', done: true },
  { id: 'rc-6', label: 'Quantified project contributions', done: false },
];

export const PORTFOLIO_CHECKLIST_INITIAL = [
  { id: 'pc-1', label: 'Custom portfolio overview & bio', done: true },
  { id: 'pc-2', label: '3 featured projects with READMEs', done: true },
  { id: 'pc-3', label: 'Live mobile-responsive previews', done: false },
  { id: 'pc-4', label: 'Clear GitHub profile & pinned repos', done: true },
];

export const RESUME_IMPROVEMENTS = [
  'Add measurable project contributions (e.g., "Reduced page load time" or "Used by 1,400+ students").',
  'Include relevant technical skills tied directly to your target role.',
  'Improve project descriptions with problem, architecture, and outcome.',
  'Add evidence-backed achievements from your Skill Passport.',
  'Highlight relevant coursework (Data Structures, DBMS, Web Engineering).',
];

export const INTERVIEW_QUESTIONS: InterviewQuestionItem[] = [
  {
    id: 'iq-1',
    role: 'Frontend Developer',
    type: 'Technical',
    difficulty: 'Beginner',
    question: 'What is the Virtual DOM?',
    sampleFeedback: {
      relevance: 'Strong conceptual relevance (Illustrative demo feedback).',
      coveredConcepts: ['Lightweight JS copy of real DOM', 'Diffing / reconciliation'],
      improvements: ['Mention batching updates to minimize expensive browser reflows.'],
      suggestedPoints: ['Explain how React compares previous and next Virtual DOM trees before updating only changed nodes.'],
    },
  },
  {
    id: 'iq-2',
    role: 'Frontend Developer',
    type: 'Technical',
    difficulty: 'Beginner',
    question: 'Explain the difference between let, const, and var.',
    sampleFeedback: {
      relevance: 'Directly tests core JavaScript scoping (Illustrative demo feedback).',
      coveredConcepts: ['Block vs function scope', 'Reassignment rules'],
      improvements: ['Contrast hoisting behavior and the Temporal Dead Zone (TDZ).'],
      suggestedPoints: ['Highlight why `const` is preferred by default for predictable code.'],
    },
  },
  {
    id: 'iq-3',
    role: 'Frontend Developer',
    type: 'Technical',
    difficulty: 'Intermediate',
    question: 'What are React Hooks and why were they introduced?',
    sampleFeedback: {
      relevance: 'Core React competency question (Illustrative demo feedback).',
      coveredConcepts: ['useState & useEffect', 'Reusable stateful logic'],
      improvements: ['Include the Rules of Hooks (top-level calls only).'],
      suggestedPoints: ['Mention custom hooks for sharing logic across components without prop drilling or wrapper hell.'],
    },
  },
  {
    id: 'iq-4',
    role: 'Frontend Developer',
    type: 'Technical',
    difficulty: 'Intermediate',
    question: 'What is the difference between Flexbox and CSS Grid?',
    sampleFeedback: {
      relevance: 'Essential layout system question (Illustrative demo feedback).',
      coveredConcepts: ['1D vs 2D layout', 'Content-first vs layout-first'],
      improvements: ['Give a real UI example for each (navbar = Flexbox, dashboard grid = Grid).'],
      suggestedPoints: ['Explain how combining both gives clean responsive structures.'],
    },
  },
  {
    id: 'iq-5',
    role: 'Frontend Developer',
    type: 'Technical',
    difficulty: 'Intermediate',
    question: 'How does API integration work in a React application?',
    sampleFeedback: {
      relevance: 'Practical real-world frontend workflow (Illustrative demo feedback).',
      coveredConcepts: ['fetch / async-await', 'Loading & error states'],
      improvements: ['Mention aborting stale requests or caching responses.'],
      suggestedPoints: ['Walk through request lifecycle: loading → success → error fallback.'],
    },
  },
  {
    id: 'iq-6',
    role: 'Frontend Developer',
    type: 'HR',
    difficulty: 'Beginner',
    question: 'Why are you interested in Frontend Development as a career?',
    sampleFeedback: {
      relevance: 'Assesses motivation and role clarity (Illustrative demo feedback).',
      coveredConcepts: ['User impact', 'Design + engineering blend'],
      improvements: ['Tie your answer to a specific project from your Skill Passport.'],
      suggestedPoints: ['Keep your response concise (60–90 seconds) and outcome-focused.'],
    },
  },
  {
    id: 'iq-7',
    role: 'Frontend Developer',
    type: 'Behavioral',
    difficulty: 'Intermediate',
    question: 'Tell me about a time you resolved a challenging bug or team disagreement.',
    sampleFeedback: {
      relevance: 'Evaluates collaboration and problem-solving (Illustrative demo feedback).',
      coveredConcepts: ['STAR structure (Situation, Task, Action, Result)'],
      improvements: ['Emphasize what you learned and how you prevented recurrence.'],
      suggestedPoints: ['Focus on constructive communication and verifiable project outcomes.'],
    },
  },
];

export const INITIAL_CAREER_GOALS: SavedCareerGoal[] = [
  {
    id: 'cg-1',
    careerId: 'frontend',
    title: 'Frontend Developer',
    targetRole: 'Frontend Developer Intern',
    preparationProgress: 72,
    skillsRemaining: 3,
    roadmapCompletion: 20,
    lastUpdated: 'Today',
    isPrimary: true,
  },
  {
    id: 'cg-2',
    careerId: 'fullstack',
    title: 'Full Stack Developer',
    targetRole: 'Full Stack Software Intern',
    preparationProgress: 60,
    skillsRemaining: 4,
    roadmapCompletion: 15,
    lastUpdated: '3 days ago',
    isPrimary: false,
  },
];
