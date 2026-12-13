import mongoose, { Schema, type Document } from 'mongoose';

export interface IAdmin extends Document {
  email: string;
  passwordHash: string;
  name: string;
  role: 'admin';
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true, default: 'Ankit Raj' },
    role: { type: String, enum: ['admin'], default: 'admin' },
  },
  { timestamps: true },
);

const ProfileSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    headline: { type: String, required: true, trim: true },
    intro: { type: String, required: true, trim: true },
    aboutSummary: { type: [String], default: [] },
    aboutFocusAreas: { type: [String], default: [] },
    email: { type: String, required: true, trim: true },
    location: { type: String, default: '', trim: true },
    university: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    graduationYear: { type: String, required: true, trim: true },
    stage: { type: String, required: true, trim: true },
    avatarUrl: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    resumeFileName: { type: String, default: 'Ankit_Raj_Resume.pdf' },
    socialLinks: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      email: { type: String, default: '' },
      website: { type: String, default: '' },
    },
  },
  { timestamps: true },
);

const ProjectSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    shortDescription: { type: String, required: true, trim: true },
    fullDescription: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, default: 'Web Application' },
    technologies: { type: [String], default: [] },
    features: { type: [String], default: [] },
    imageUrl: { type: String, default: '' },
    liveUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    featured: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

const SkillSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);
SkillSchema.index({ category: 1, order: 1 });

const ExperienceSchema = new Schema(
  {
    organization: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['leadership', 'program', 'internship', 'employment'],
      default: 'leadership',
      index: true,
    },
    startDate: { type: String, default: '', trim: true },
    endDate: { type: String, default: '', trim: true },
    current: { type: Boolean, default: false },
    description: { type: String, required: true, trim: true },
    responsibilities: { type: [String], default: [] },
    skillsDeveloped: { type: [String], default: [] },
    logoUrl: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

const EducationSchema = new Schema(
  {
    institution: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    highlights: { type: [String], default: [] },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

const CertificationSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    issuerLogo: { type: String, default: '', trim: true },
    category: { type: String, default: 'Courses & Programs', trim: true, index: true },
    issueDate: { type: String, default: '', trim: true },
    credentialId: { type: String, default: '', trim: true },
    credentialUrl: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '' },
    description: { type: String, default: '', trim: true },
    verified: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

const AchievementSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    organization: { type: String, required: true, trim: true },
    date: { type: String, default: '', trim: true },
    category: { type: String, default: 'Technical', trim: true },
    description: { type: String, default: '', trim: true },
    credentialUrl: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

const ContactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    read: { type: Boolean, default: false, index: true },
    ipHash: { type: String, default: '' },
  },
  { timestamps: true },
);
ContactMessageSchema.index({ createdAt: -1 });

export const AdminModel = mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema);
export const ProfileModel = mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);
export const ProjectModel = mongoose.models.Project || mongoose.model('Project', ProjectSchema);
export const SkillModel = mongoose.models.Skill || mongoose.model('Skill', SkillSchema);
export const ExperienceModel =
  mongoose.models.Experience || mongoose.model('Experience', ExperienceSchema);
export const EducationModel =
  mongoose.models.Education || mongoose.model('Education', EducationSchema);
export const CertificationModel =
  mongoose.models.Certification || mongoose.model('Certification', CertificationSchema);
export const AchievementModel =
  mongoose.models.Achievement || mongoose.model('Achievement', AchievementSchema);
export const ContactMessageModel =
  mongoose.models.ContactMessage || mongoose.model('ContactMessage', ContactMessageSchema);
