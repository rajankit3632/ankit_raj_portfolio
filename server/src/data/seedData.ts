import type {
  AchievementItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProfileData,
  ProjectItem,
  SkillItem,
} from '../../../src/types/portfolio.ts';

export const DEFAULT_PROFILE: Omit<ProfileData, 'id' | 'hasCustomResume'> = {
  name: 'Ankit Raj',
  headline: 'Software Engineer | Computer Science & Engineering',
  intro:
    'I build practical digital solutions through software development, problem-solving, and continuous learning.',
  aboutSummary: [
    'I am Ankit Raj, an undergraduate Computer Science & Engineering student at JIS University (Class of 2029) with a strong focus on software development and foundational engineering principles.',
    'My work centers on building practical web applications, strengthening problem-solving skills through data structures and algorithms, and learning modern full-stack technologies by shipping real projects.',
    'Through technical communities, hackathons, and structured leadership programs, I continue to refine my collaborative workflow, system design thinking, and engineering discipline for software engineering roles and internships.',
  ],
  aboutFocusAreas: [
    'Full-stack web application development with TypeScript, React, Node.js, and REST APIs',
    'Core Computer Science fundamentals including Data Structures, Algorithms, OOP, and DBMS',
    'Designing maintainable, user-focused tools that address real student and workflow challenges',
    'Collaborative problem-solving, peer technical communities, and continuous engineering growth',
  ],
  email: 'rajankit3632@gmail.com',
  location: 'Kolkata, India',
  university: 'JIS University',
  degree: 'B.Tech in Computer Science & Engineering',
  graduationYear: '2029',
  stage: 'Undergraduate Student',
  avatarUrl: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_6.11.06_PM_7f844f59.jpeg',
  resumeUrl: '',
  resumeFileName: 'Ankit_Raj_Resume.pdf',
  socialLinks: {
    github: 'https://github.com/rajankit3632',
    linkedin: 'https://www.linkedin.com',
    email: 'rajankit3632@gmail.com',
    website: '',
  },
};

export const DEFAULT_PROJECTS: Omit<ProjectItem, 'id'>[] = [
  {
    slug: 'study-buddy',
    title: 'Study Buddy',
    shortDescription:
      'An all-in-one student productivity and study management platform unifying tasks, calendars, notes, focus sessions, and academic planning.',
    fullDescription:
      'Study Buddy is a comprehensive student productivity platform designed to bring everyday academic workflows into a single structured workspace. Instead of scattering syllabi, assignments, exam schedules, attendance records, and focus timers across separate apps, Study Buddy unifies academic organization with integrated analytics and external service workflows.',
    category: 'Productivity Platform',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Google Drive Integration', 'Spotify Integration', 'Vercel'],
    features: [
      'Task management',
      'Calendar',
      'Subject and syllabus management',
      'Assignment tracking',
      'Attendance monitoring',
      'Focus timer',
      'Exam planner',
      'Notes',
      'Productivity analytics',
      'Google Drive integration',
      'AI study assistant',
      'Spotify integration',
    ],
    imageUrl: '',
    liveUrl: 'https://studybuddy-lac-pi.vercel.app',
    githubUrl: '',
    featured: true,
    order: 1,
  },
  {
    slug: 'assessgen',
    title: 'AssessGen',
    shortDescription:
      'A placement assessment test generation and management tool built to streamline technical test creation and structured evaluation.',
    fullDescription:
      'AssessGen is a focused placement assessment generation and management web application created to simplify how technical tests and practice assessments are structured, configured, and managed for campus placement preparation.',
    category: 'Assessment Tool',
    technologies: ['React', 'TypeScript', 'JavaScript', 'Web Application', 'Vercel'],
    features: [
      'Placement assessment test generation',
      'Assessment organization and management workflow',
      'Clean web interface deployed for live browser access',
      'Open-source codebase available on GitHub',
    ],
    imageUrl: '/images/projects/assessgen.png',
    liveUrl: 'https://assess-gen.vercel.app/',
    githubUrl: 'https://github.com/rajankit3632/AssessGen',
    featured: true,
    order: 2,
  },
  {
    slug: 'silentspot',
    title: 'SilentSpot',
    shortDescription:
      'A smart campus-space recommendation project designed to help students discover suitable study environments using environmental and facility factors.',
    fullDescription:
      'SilentSpot helps students locate appropriate study spaces across campus by combining environmental indicators, connectivity evaluation, facility criteria, and machine learning-backed predictions into actionable location-based recommendations.',
    category: 'Smart Campus & ML',
    technologies: ['Python', 'Machine Learning', 'Location-Based Recommendations', 'GitHub'],
    features: [
      'Acoustic environment prediction',
      'Connectivity evaluation',
      'Facility assessment',
      'Location-based recommendations',
      'Machine learning integration',
    ],
    imageUrl: '/images/projects/silentspot.png',
    liveUrl: '',
    githubUrl: 'https://github.com/kazi716/silentspot',
    featured: true,
    order: 3,
  },
];

export const DEFAULT_SKILLS: Omit<SkillItem, 'id'>[] = [
  // Programming Languages
  { name: 'C++', category: 'Programming Languages', order: 1 },
  { name: 'Java', category: 'Programming Languages', order: 2 },
  { name: 'JavaScript', category: 'Programming Languages', order: 3 },
  { name: 'Python', category: 'Programming Languages', order: 4 },
  // Frontend Development
  { name: 'HTML', category: 'Frontend Development', order: 1 },
  { name: 'CSS', category: 'Frontend Development', order: 2 },
  { name: 'React.js', category: 'Frontend Development', order: 3 },
  { name: 'TypeScript', category: 'Frontend Development', order: 4 },
  // Backend Development
  { name: 'Node.js', category: 'Backend Development', order: 1 },
  { name: 'Express.js', category: 'Backend Development', order: 2 },
  { name: 'REST APIs', category: 'Backend Development', order: 3 },
  // Database
  { name: 'MongoDB', category: 'Database', order: 1 },
  { name: 'Firebase', category: 'Database', order: 2 },
  { name: 'SQL', category: 'Database', order: 3 },
  // Tools & Platforms
  { name: 'Git', category: 'Tools & Platforms', order: 1 },
  { name: 'GitHub', category: 'Tools & Platforms', order: 2 },
  { name: 'VS Code', category: 'Tools & Platforms', order: 3 },
  { name: 'Vercel', category: 'Tools & Platforms', order: 4 },
  { name: 'Postman', category: 'Tools & Platforms', order: 5 },
  // Core Computer Science
  { name: 'Data Structures & Algorithms', category: 'Core Computer Science', order: 1 },
  { name: 'Object-Oriented Programming', category: 'Core Computer Science', order: 2 },
  { name: 'Database Management Systems', category: 'Core Computer Science', order: 3 },
  { name: 'Operating Systems', category: 'Core Computer Science', order: 4 },
  { name: 'Computer Networks', category: 'Core Computer Science', order: 5 },
];

export const DEFAULT_EXPERIENCES: Omit<ExperienceItem, 'id'>[] = [
  {
    organization: 'GeeksforGeeks',
    role: 'Campus Mantri',
    type: 'leadership',
    startDate: '',
    endDate: '',
    current: false,
    description:
      'Campus student leadership role representing GeeksforGeeks within the university developer community. Details, dates, and specific initiatives can be updated directly through the portfolio admin dashboard.',
    responsibilities: [],
    skillsDeveloped: ['Community Leadership', 'Technical Communication', 'Peer Collaboration'],
    logoUrl: '',
    order: 1,
  },
  {
    organization: 'McKinsey.org Forward Program',
    role: 'Program Graduate',
    type: 'program',
    startDate: '',
    endDate: '',
    current: false,
    description:
      'Completed the McKinsey.org Forward Program focused on structured problem-solving, adaptability, digital communication, and workplace readiness.',
    responsibilities: [],
    skillsDeveloped: ['Structured Problem-Solving', 'Professional Communication', 'Adaptability'],
    logoUrl: '',
    order: 2,
  },
];

export const DEFAULT_EDUCATION: Omit<EducationItem, 'id'>[] = [
  {
    institution: 'JIS University',
    degree: 'Bachelor of Technology (B.Tech)',
    department: 'Computer Science & Engineering',
    duration: '2025–2029',
    description:
      'Pursuing an undergraduate degree in Computer Science & Engineering with coursework and independent study spanning data structures, algorithms, software engineering, database systems, operating systems, and computer networks.',
    highlights: [
      'OWASP JIS University Daily QOTD Tournament – 3rd Place',
      'SIH Internal Hackathon participant',
      'Active builder of student-focused software projects',
    ],
    order: 1,
  },
];

export const DEFAULT_CERTIFICATIONS: Omit<CertificationItem, 'id'>[] = [
  {
    title: 'McKinsey.org Forward Program',
    issuer: 'McKinsey.org',
    issuerLogo: '',
    category: 'Courses & Programs',
    issueDate: '',
    credentialId: '',
    credentialUrl: '',
    imageUrl: '',
    description:
      'Program graduate credential recognizing completion of foundational leadership, structured problem-solving, and communication modules.',
    verified: false,
    featured: true,
    order: 1,
  },
];

export const DEFAULT_ACHIEVEMENTS: Omit<AchievementItem, 'id'>[] = [
  {
    title: 'OWASP JIS University Daily QOTD Tournament – 3rd Place',
    organization: 'OWASP JIS University',
    date: '',
    category: 'Competition',
    description:
      'Secured 3rd place in the OWASP JIS University Daily Question of the Day (QOTD) Tournament.',
    credentialUrl: '',
    imageUrl: '',
    order: 1,
  },
  {
    title: 'SIH Internal Hackathon Participation',
    organization: 'Smart India Hackathon — JIS University',
    date: '',
    category: 'Hackathon',
    description:
      'Participated in the Smart India Hackathon (SIH) internal institutional round, collaborating on problem analysis and solution prototyping.',
    credentialUrl: '',
    imageUrl: '',
    order: 2,
  },
];
