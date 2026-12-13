export interface SocialLinks {
  github: string;
  linkedin: string;
  email: string;
  website?: string;
}

export interface ProfileData {
  id: string;
  name: string;
  headline: string;
  intro: string;
  aboutSummary: string[];
  aboutFocusAreas: string[];
  email: string;
  location: string;
  university: string;
  degree: string;
  graduationYear: string;
  stage: string;
  avatarUrl: string;
  resumeUrl: string;
  resumeFileName: string;
  hasCustomResume: boolean;
  socialLinks: SocialLinks;
  updatedAt?: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  technologies: string[];
  features: string[];
  imageUrl: string;
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type SkillCategory =
  | 'Programming Languages'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Database'
  | 'Tools & Platforms'
  | 'Core Computer Science';

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type ExperienceType = 'leadership' | 'program' | 'internship' | 'employment';

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  type: ExperienceType;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  responsibilities: string[];
  skillsDeveloped: string[];
  logoUrl: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  department: string;
  duration: string;
  description: string;
  highlights: string[];
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CertificateCategory =
  | 'Technical'
  | 'Hackathons'
  | 'Competitions'
  | 'Leadership'
  | 'Courses & Programs'
  | 'Workshops'
  | 'Other';

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issuerLogo: string;
  category: string;
  issueDate: string;
  credentialId: string;
  credentialUrl: string;
  imageUrl: string;
  description: string;
  verified: boolean;
  featured: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  category: string;
  description: string;
  credentialUrl: string;
  imageUrl: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface PortfolioPayload {
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
}

export interface AdminOverview {
  counts: {
    projects: number;
    skills: number;
    experiences: number;
    education: number;
    certifications: number;
    achievements: number;
    totalMessages: number;
    unreadMessages: number;
  };
  storageMode: 'mongodb' | 'local';
  hasCustomResume: boolean;
  recentMessages: ContactMessageItem[];
}
