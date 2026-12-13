export type NotificationCategory =
  | 'Academic'
  | 'Career & Internships'
  | 'Skills & Learning'
  | 'Team Builder'
  | 'Campus Updates';

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  fullDescription: string;
  category: NotificationCategory;
  timestamp: string;
  dateLabel: string;
  read: boolean;
  saved: boolean;
  important: boolean;
  relatedModule: string;
  actionLabel: string;
  actionRoute: string;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Assignment Reminder',
    description:
      'Your Data Structures assignment is due tomorrow. Make sure to submit it before the deadline.',
    fullDescription:
      'Illustrative reminder: Your Data Structures assignment covering Stacks, Queues, and Linked Lists is due tomorrow at 11:59 PM. Review your notes or practice problems in the AI Academic Companion before submitting.',
    category: 'Academic',
    timestamp: '2026-12-12T18:30:00Z',
    dateLabel: 'Today, 6:30 PM',
    read: false,
    saved: false,
    important: true,
    relatedModule: 'AI Academic Companion',
    actionLabel: 'View Academic Companion',
    actionRoute: '/companion',
  },
  {
    id: 'n-2',
    title: 'New Internship Match',
    description:
      'A Frontend Developer internship matches several of the skills in your Skill Passport.',
    fullDescription:
      'Sample match update: Based on your illustrative Skill Passport entries (React, HTML, CSS, Git), a Frontend Developer Intern opportunity shows strong compatibility. Compatibility scores are indicators only and do not guarantee selection.',
    category: 'Career & Internships',
    timestamp: '2026-12-12T16:10:00Z',
    dateLabel: 'Today, 4:10 PM',
    read: false,
    saved: true,
    important: true,
    relatedModule: 'Internship Matching',
    actionLabel: 'Explore Internship',
    actionRoute: '/internships',
  },
  {
    id: 'n-3',
    title: 'Team Invitation',
    description:
      'You have received an invitation to join a student project team.',
    fullDescription:
      'Sample invitation: A student project team looking for a Frontend Developer has sent an opt-in invitation preview. Review project goals, required roles, and expected weekly commitment before deciding whether to accept.',
    category: 'Team Builder',
    timestamp: '2026-12-12T13:45:00Z',
    dateLabel: 'Today, 1:45 PM',
    read: false,
    saved: false,
    important: true,
    relatedModule: 'Team Builder',
    actionLabel: 'Open Team Builder',
    actionRoute: '/teams',
  },
  {
    id: 'n-4',
    title: 'Study Plan Update',
    description:
      'You have completed 3 out of 5 topics in your weekly learning plan.',
    fullDescription:
      'Illustrative progress update: Great consistency! You have checked off 3 of 5 planned topics for this week. Two topics remain to complete your current study sprint.',
    category: 'Academic',
    timestamp: '2026-12-12T09:15:00Z',
    dateLabel: 'Today, 9:15 AM',
    read: false,
    saved: false,
    important: false,
    relatedModule: 'AI Academic Companion',
    actionLabel: 'View Study Plan',
    actionRoute: '/companion',
  },
  {
    id: 'n-5',
    title: 'Application Status Update',
    description:
      'Your application status has been updated. Check your internship tracker.',
    fullDescription:
      'Sample tracker update: One of your tracked internship applications has a sample status change. Open Internship Matching to inspect your application stage timeline and notes.',
    category: 'Career & Internships',
    timestamp: '2026-12-11T17:20:00Z',
    dateLabel: 'Yesterday, 5:20 PM',
    read: false,
    saved: false,
    important: false,
    relatedModule: 'Internship Matching',
    actionLabel: 'Check Tracker',
    actionRoute: '/internships',
  },
  {
    id: 'n-6',
    title: 'Learning Milestone',
    description:
      'Congratulations! You completed the Java fundamentals learning module.',
    fullDescription:
      'Sample milestone: You have completed the Java Fundamentals learning module in your roadmap. Consider attaching a small project or assessment result to your Skill Passport as supporting evidence.',
    category: 'Skills & Learning',
    timestamp: '2026-12-11T11:30:00Z',
    dateLabel: 'Yesterday, 11:30 AM',
    read: true,
    saved: true,
    important: false,
    relatedModule: 'My Learning Path',
    actionLabel: 'View Learning Path',
    actionRoute: '/companion',
  },
  {
    id: 'n-7',
    title: 'Connection Request',
    description:
      'A student has sent you a connection request through Team Builder.',
    fullDescription:
      'Sample privacy notice: A peer interested in collaborating on a college hackathon project has requested to connect. Your full profile stays private unless you explicitly accept.',
    category: 'Team Builder',
    timestamp: '2026-12-10T19:00:00Z',
    dateLabel: 'Dec 10, 7:00 PM',
    read: true,
    saved: false,
    important: false,
    relatedModule: 'Team Builder',
    actionLabel: 'Review Request',
    actionRoute: '/teams',
  },
  {
    id: 'n-8',
    title: 'Skill Gap Recommendation',
    description:
      'Consider improving your SQL skills to strengthen your Data Analyst career pathway.',
    fullDescription:
      'Illustrative recommendation: Comparing your sample Skill Passport with the Data Analyst role blueprint suggests strengthening SQL joins, aggregations, and query fundamentals.',
    category: 'Skills & Learning',
    timestamp: '2026-12-10T14:05:00Z',
    dateLabel: 'Dec 10, 2:05 PM',
    read: true,
    saved: false,
    important: false,
    relatedModule: 'Career Guidance',
    actionLabel: 'Explore Career Guidance',
    actionRoute: '/career',
  },
  {
    id: 'n-9',
    title: 'Quiz Reminder',
    description:
      'Your Python practice quiz is waiting for you.',
    fullDescription:
      'Sample academic nudge: You have an unattempted Python practice quiz ready inside Study Tools. Taking short self-quizzes helps reinforce key syntax and problem-solving patterns.',
    category: 'Academic',
    timestamp: '2026-12-09T16:40:00Z',
    dateLabel: 'Dec 9, 4:40 PM',
    read: true,
    saved: false,
    important: false,
    relatedModule: 'AI Academic Companion',
    actionLabel: 'Open Study Tools',
    actionRoute: '/companion',
  },
  {
    id: 'n-10',
    title: 'Profile Improvement',
    description:
      'Adding project evidence to your Skill Passport could improve your internship profile.',
    fullDescription:
      'Sample tip: Skills with attached project repositories or certificates provide clearer evidence than self-reported entries alone. Update your Skill Passport whenever you complete a new build.',
    category: 'Career & Internships',
    timestamp: '2026-12-09T10:15:00Z',
    dateLabel: 'Dec 9, 10:15 AM',
    read: true,
    saved: false,
    important: false,
    relatedModule: 'My Skill Passport',
    actionLabel: 'Open Skill Passport',
    actionRoute: '/passport',
  },
  {
    id: 'n-11',
    title: 'Upcoming Event',
    description:
      'A technical workshop is coming up. Check the event details.',
    fullDescription:
      'Sample campus event: A student-led technical workshop on modern web development is listed in your illustrative Campus Companion schedule. Always confirm official dates and venue on your college portal.',
    category: 'Campus Updates',
    timestamp: '2026-12-08T15:00:00Z',
    dateLabel: 'Dec 8, 3:00 PM',
    read: true,
    saved: false,
    important: true,
    relatedModule: 'Campus Companion',
    actionLabel: 'Open Campus Companion',
    actionRoute: '/companion',
  },
  {
    id: 'n-12',
    title: 'Campus Announcement',
    description:
      'There is a new campus update available in AI Campus Companion.',
    fullDescription:
      'Sample announcement: New illustrative notices are available inside AI Campus Companion. Always verify official college announcements through your institution website or notice board.',
    category: 'Campus Updates',
    timestamp: '2026-12-07T11:10:00Z',
    dateLabel: 'Dec 7, 11:10 AM',
    read: true,
    saved: false,
    important: false,
    relatedModule: 'Campus Companion',
    actionLabel: 'View Announcements',
    actionRoute: '/companion',
  },
];
