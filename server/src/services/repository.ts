import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import type {
  AchievementItem,
  AdminOverview,
  CertificationItem,
  ContactMessageItem,
  EducationItem,
  ExperienceItem,
  PortfolioPayload,
  ProfileData,
  ProjectItem,
  SkillItem,
} from '../../../src/types/portfolio.ts';
import { isMongoConnected } from '../config/db.ts';
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_CERTIFICATIONS,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
} from '../data/seedData.ts';
import {
  AchievementModel,
  AdminModel,
  CertificationModel,
  ContactMessageModel,
  EducationModel,
  ExperienceModel,
  ProfileModel,
  ProjectModel,
  SkillModel,
} from '../models/index.ts';
import { slugify } from '../utils/validation.ts';

interface StoredAdmin {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'admin';
  createdAt: string;
}

interface LocalStoreSchema {
  admin: StoredAdmin | null;
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  contactMessages: ContactMessageItem[];
}

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'portfolio-db.json');

function genId(): string {
  return crypto.randomBytes(12).toString('hex');
}

function nowIso(): string {
  return new Date().toISOString();
}

function buildInitialLocalStore(): LocalStoreSchema {
  const timestamp = nowIso();
  return {
    admin: null,
    profile: {
      id: 'primary-profile',
      ...DEFAULT_PROFILE,
      hasCustomResume: false,
      updatedAt: timestamp,
    },
    projects: DEFAULT_PROJECTS.map((item) => ({
      ...item,
      id: genId(),
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    skills: DEFAULT_SKILLS.map((item) => ({
      ...item,
      id: genId(),
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    experiences: DEFAULT_EXPERIENCES.map((item) => ({
      ...item,
      id: genId(),
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    education: DEFAULT_EDUCATION.map((item) => ({
      ...item,
      id: genId(),
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    certifications: DEFAULT_CERTIFICATIONS.map((item) => ({
      ...item,
      id: genId(),
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    achievements: DEFAULT_ACHIEVEMENTS.map((item) => ({
      ...item,
      id: genId(),
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    contactMessages: [],
  };
}

let cachedLocalStore: LocalStoreSchema | null = null;

function readLocalStore(): LocalStoreSchema {
  if (cachedLocalStore) return cachedLocalStore;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as LocalStoreSchema;
      cachedLocalStore = parsed;
      return parsed;
    } catch {
      // Rebuild cleanly if corrupt
    }
  }
  const initial = buildInitialLocalStore();
  writeLocalStore(initial);
  return initial;
}

function writeLocalStore(data: LocalStoreSchema): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  cachedLocalStore = data;
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

function mapDoc<T>(doc: Record<string, unknown>): T {
  const { _id, __v, ...rest } = doc;
  return {
    id: String(_id),
    ...rest,
  } as T;
}

const PROJECT_IMAGE_FIELDS = [
  'imageUrl',
  'image',
  'imagePath',
  'img',
  'imgUrl',
  'thumbnail',
  'thumbnailUrl',
  'screenshot',
  'screenshotUrl',
  'previewImage',
  'previewUrl',
  'coverImage',
  'cover',
  'banner',
  'bannerUrl',
  'images',
  'screenshots',
] as const;

function extractImageUrlValue(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = extractImageUrlValue(item);
      if (found) return found;
    }
    return '';
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return (
      extractImageUrlValue(obj.secure_url) ||
      extractImageUrlValue(obj.url) ||
      extractImageUrlValue(obj.src) ||
      extractImageUrlValue(obj.path) ||
      ''
    );
  }
  return '';
}

function normalizeImagePath(raw: string): string {
  const cleaned = raw.replace(/\\/g, '/').trim();
  if (!cleaned) return '';

  // Convert Google Drive share links into direct image URLs so <img> renders reliably
  const driveFileMatch = cleaned.match(
    /^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i,
  );
  if (driveFileMatch) {
    return `https://lh3.googleusercontent.com/d/${driveFileMatch[1]}`;
  }
  const driveOpenMatch = cleaned.match(
    /^https?:\/\/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i,
  );
  if (driveOpenMatch) {
    return `https://lh3.googleusercontent.com/d/${driveOpenMatch[1]}`;
  }

  if (
    cleaned.startsWith('http://') ||
    cleaned.startsWith('https://') ||
    cleaned.startsWith('data:image/') ||
    cleaned.startsWith('//') ||
    cleaned.startsWith('/')
  ) {
    return cleaned;
  }
  return `/${cleaned.replace(/^\.\//, '')}`;
}

const CERTIFICATE_IMAGE_FIELDS = [
  'imageUrl',
  'certificateImage',
  'certImage',
  'certificateImageUrl',
  'image',
  'imagePath',
  'img',
  'imgUrl',
  'thumbnail',
  'thumbnailUrl',
  'previewImage',
  'previewUrl',
  'fileUrl',
  'photo',
  'coverImage',
  'images',
  'certificates',
] as const;

function resolveCertificateImage(doc: Record<string, unknown>): string {
  for (const field of CERTIFICATE_IMAGE_FIELDS) {
    const candidate = extractImageUrlValue(doc[field]);
    if (candidate) {
      return normalizeImagePath(candidate);
    }
  }
  return '';
}

function normalizeCertificationRecord(doc: Record<string, unknown>): CertificationItem {
  const raw = mapDoc<Partial<CertificationItem> & { id: string }>(doc);
  const rawLogo =
    extractImageUrlValue(doc.issuerLogo) ||
    extractImageUrlValue(doc.logoUrl) ||
    extractImageUrlValue(doc.logo);
  return {
    id: raw.id,
    title: raw.title ?? '',
    issuer: raw.issuer ?? '',
    issuerLogo: rawLogo ? normalizeImagePath(rawLogo) : '',
    category: raw.category?.trim() || 'Courses & Programs',
    issueDate: raw.issueDate ?? '',
    credentialId: raw.credentialId ?? '',
    credentialUrl: raw.credentialUrl ?? '',
    imageUrl: resolveCertificateImage(doc),
    description: raw.description ?? '',
    verified: Boolean(raw.verified),
    featured: Boolean(raw.featured),
    order: typeof raw.order === 'number' ? raw.order : 0,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function normalizeAchievementRecord(doc: Record<string, unknown>): AchievementItem {
  const mapped = mapDoc<AchievementItem>(doc);
  return {
    ...mapped,
    imageUrl: resolveCertificateImage(doc),
  };
}

function normalizeProjectRecord(doc: Record<string, unknown>): ProjectItem {
  const mapped = mapDoc<ProjectItem>(doc);
  let resolved = '';
  for (const field of PROJECT_IMAGE_FIELDS) {
    const candidate = extractImageUrlValue(doc[field]);
    if (candidate) {
      resolved = normalizeImagePath(candidate);
      break;
    }
  }
  return {
    ...mapped,
    imageUrl: resolved,
  };
}

export async function ensureSeededData(): Promise<void> {
  if (!isMongoConnected()) {
    readLocalStore();
    return;
  }

  const profileCount = await ProfileModel.countDocuments();
  if (profileCount === 0) {
    await ProfileModel.create(DEFAULT_PROFILE);
  }
  const projectCount = await ProjectModel.countDocuments();
  if (projectCount === 0) {
    await ProjectModel.insertMany(DEFAULT_PROJECTS);
  }
  const skillCount = await SkillModel.countDocuments();
  if (skillCount === 0) {
    await SkillModel.insertMany(DEFAULT_SKILLS);
  }
  const expCount = await ExperienceModel.countDocuments();
  if (expCount === 0) {
    await ExperienceModel.insertMany(DEFAULT_EXPERIENCES);
  }
  const eduCount = await EducationModel.countDocuments();
  if (eduCount === 0) {
    await EducationModel.insertMany(DEFAULT_EDUCATION);
  }
  const certCount = await CertificationModel.countDocuments();
  if (certCount === 0) {
    await CertificationModel.insertMany(DEFAULT_CERTIFICATIONS);
  }
  const achCount = await AchievementModel.countDocuments();
  if (achCount === 0) {
    await AchievementModel.insertMany(DEFAULT_ACHIEVEMENTS);
  }
}

export const repository = {
  // ---------------- Admin ----------------
  async getStoredAdmin(): Promise<StoredAdmin | null> {
    if (isMongoConnected()) {
      const admin = await AdminModel.findOne({ role: 'admin' }).lean();
      if (!admin) return null;
      return {
        id: String(admin._id),
        email: admin.email,
        passwordHash: admin.passwordHash,
        name: admin.name,
        role: 'admin',
        createdAt: new Date(admin.createdAt).toISOString(),
      };
    }
    return readLocalStore().admin;
  },

  async createInitialAdmin(input: {
    email: string;
    passwordHash: string;
    name: string;
  }): Promise<StoredAdmin | null> {
    if (isMongoConnected()) {
      const existingCount = await AdminModel.countDocuments();
      if (existingCount > 0) return null;
      const created = await AdminModel.create({
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        name: input.name,
        role: 'admin',
      });
      return {
        id: String(created._id),
        email: created.email,
        passwordHash: created.passwordHash,
        name: created.name,
        role: 'admin',
        createdAt: created.createdAt.toISOString(),
      };
    }
    const store = readLocalStore();
    if (store.admin) return null;
    const admin: StoredAdmin = {
      id: genId(),
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      name: input.name,
      role: 'admin',
      createdAt: nowIso(),
    };
    store.admin = admin;
    writeLocalStore(store);
    return admin;
  },

  // ---------------- Public Aggregated Portfolio ----------------
  async getFullPortfolio(): Promise<PortfolioPayload> {
    const [profile, projects, skills, experiences, education, certifications, achievements] =
      await Promise.all([
        this.getProfile(),
        this.listProjects(),
        this.listSkills(),
        this.listExperiences(),
        this.listEducation(),
        this.listCertifications(),
        this.listAchievements(),
      ]);

    return {
      profile,
      projects,
      skills,
      experiences,
      education,
      certifications,
      achievements,
    };
  },

  // ---------------- Profile ----------------
  async getProfile(): Promise<ProfileData> {
    if (isMongoConnected()) {
      const doc = await ProfileModel.findOne().lean();
      if (!doc) {
        const created = await ProfileModel.create(DEFAULT_PROFILE);
        const mapped = mapDoc<ProfileData>(created.toObject() as unknown as Record<string, unknown>);
        return { ...mapped, hasCustomResume: Boolean(mapped.resumeUrl) };
      }
      const mapped = mapDoc<ProfileData>(doc as unknown as Record<string, unknown>);
      return { ...mapped, hasCustomResume: Boolean(mapped.resumeUrl) };
    }
    const profile = readLocalStore().profile;
    return { ...profile, hasCustomResume: Boolean(profile.resumeUrl) };
  },

  async updateProfile(data: Partial<ProfileData>): Promise<ProfileData> {
    if (isMongoConnected()) {
      const updated = await ProfileModel.findOneAndUpdate(
        {},
        { $set: data },
        { new: true, upsert: true },
      ).lean();
      const mapped = mapDoc<ProfileData>(updated as unknown as Record<string, unknown>);
      return { ...mapped, hasCustomResume: Boolean(mapped.resumeUrl) };
    }
    const store = readLocalStore();
    store.profile = {
      ...store.profile,
      ...data,
      socialLinks: {
        ...store.profile.socialLinks,
        ...(data.socialLinks || {}),
      },
      updatedAt: nowIso(),
    };
    store.profile.hasCustomResume = Boolean(store.profile.resumeUrl);
    writeLocalStore(store);
    return store.profile;
  },

  // ---------------- Projects ----------------
  async listProjects(): Promise<ProjectItem[]> {
    if (isMongoConnected()) {
      const docs = await ProjectModel.find().sort({ order: 1, createdAt: -1 }).lean();
      return docs.map((d) => normalizeProjectRecord(d as unknown as Record<string, unknown>));
    }
    return [...readLocalStore().projects]
      .sort((a, b) => a.order - b.order)
      .map((p) => normalizeProjectRecord(p as unknown as Record<string, unknown>));
  },

  async getProjectBySlug(slug: string): Promise<ProjectItem | null> {
    const cleanSlug = slug.trim().toLowerCase();
    if (isMongoConnected()) {
      const doc = await ProjectModel.findOne({ slug: cleanSlug }).lean();
      return doc ? normalizeProjectRecord(doc as unknown as Record<string, unknown>) : null;
    }
    const found = readLocalStore().projects.find((p) => p.slug === cleanSlug);
    return found ? normalizeProjectRecord(found as unknown as Record<string, unknown>) : null;
  },

  async createProject(data: Omit<ProjectItem, 'id'>): Promise<ProjectItem> {
    const baseSlug = slugify(data.slug || data.title) || `project-${Date.now()}`;
    if (isMongoConnected()) {
      let uniqueSlug = baseSlug;
      let suffix = 1;
      while (await ProjectModel.exists({ slug: uniqueSlug })) {
        uniqueSlug = `${baseSlug}-${suffix++}`;
      }
      const created = await ProjectModel.create({ ...data, slug: uniqueSlug });
      return mapDoc<ProjectItem>(created.toObject() as unknown as Record<string, unknown>);
    }
    const store = readLocalStore();
    let uniqueSlug = baseSlug;
    let suffix = 1;
    while (store.projects.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${suffix++}`;
    }
    const item: ProjectItem = {
      ...data,
      slug: uniqueSlug,
      id: genId(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.projects.push(item);
    writeLocalStore(store);
    return item;
  },

  async updateProject(id: string, data: Partial<ProjectItem>): Promise<ProjectItem | null> {
    const sanitizedData: Partial<ProjectItem> = {
      ...data,
      ...(data.slug ? { slug: slugify(data.slug) || undefined } : {}),
    };
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return null;
      const updated = await ProjectModel.findByIdAndUpdate(
        id,
        { $set: sanitizedData },
        { new: true },
      ).lean();
      return updated ? mapDoc<ProjectItem>(updated as unknown as Record<string, unknown>) : null;
    }
    const store = readLocalStore();
    const index = store.projects.findIndex((p) => p.id === id);
    if (index === -1) return null;
    store.projects[index] = {
      ...store.projects[index],
      ...sanitizedData,
      id,
      updatedAt: nowIso(),
    };
    writeLocalStore(store);
    return store.projects[index];
  },

  async deleteProject(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return false;
      const result = await ProjectModel.findByIdAndDelete(id);
      return Boolean(result);
    }
    const store = readLocalStore();
    const prevLen = store.projects.length;
    store.projects = store.projects.filter((p) => p.id !== id);
    if (store.projects.length === prevLen) return false;
    writeLocalStore(store);
    return true;
  },

  // ---------------- Skills ----------------
  async listSkills(): Promise<SkillItem[]> {
    if (isMongoConnected()) {
      const docs = await SkillModel.find().sort({ category: 1, order: 1 }).lean();
      return docs.map((d) => mapDoc<SkillItem>(d as unknown as Record<string, unknown>));
    }
    return [...readLocalStore().skills].sort((a, b) => a.order - b.order);
  },

  async createSkill(data: Omit<SkillItem, 'id'>): Promise<SkillItem> {
    if (isMongoConnected()) {
      const created = await SkillModel.create(data);
      return mapDoc<SkillItem>(created.toObject() as unknown as Record<string, unknown>);
    }
    const store = readLocalStore();
    const item: SkillItem = { ...data, id: genId(), createdAt: nowIso(), updatedAt: nowIso() };
    store.skills.push(item);
    writeLocalStore(store);
    return item;
  },

  async updateSkill(id: string, data: Partial<SkillItem>): Promise<SkillItem | null> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return null;
      const updated = await SkillModel.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
      return updated ? mapDoc<SkillItem>(updated as unknown as Record<string, unknown>) : null;
    }
    const store = readLocalStore();
    const idx = store.skills.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    store.skills[idx] = { ...store.skills[idx], ...data, id, updatedAt: nowIso() };
    writeLocalStore(store);
    return store.skills[idx];
  },

  async deleteSkill(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return false;
      return Boolean(await SkillModel.findByIdAndDelete(id));
    }
    const store = readLocalStore();
    const prev = store.skills.length;
    store.skills = store.skills.filter((s) => s.id !== id);
    if (store.skills.length === prev) return false;
    writeLocalStore(store);
    return true;
  },

  // ---------------- Experiences ----------------
  async listExperiences(): Promise<ExperienceItem[]> {
    if (isMongoConnected()) {
      const docs = await ExperienceModel.find().sort({ order: 1, createdAt: -1 }).lean();
      return docs.map((d) => mapDoc<ExperienceItem>(d as unknown as Record<string, unknown>));
    }
    return [...readLocalStore().experiences].sort((a, b) => a.order - b.order);
  },

  async createExperience(data: Omit<ExperienceItem, 'id'>): Promise<ExperienceItem> {
    if (isMongoConnected()) {
      const created = await ExperienceModel.create(data);
      return mapDoc<ExperienceItem>(created.toObject() as unknown as Record<string, unknown>);
    }
    const store = readLocalStore();
    const item: ExperienceItem = {
      ...data,
      id: genId(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.experiences.push(item);
    writeLocalStore(store);
    return item;
  },

  async updateExperience(
    id: string,
    data: Partial<ExperienceItem>,
  ): Promise<ExperienceItem | null> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return null;
      const updated = await ExperienceModel.findByIdAndUpdate(
        id,
        { $set: data },
        { new: true },
      ).lean();
      return updated ? mapDoc<ExperienceItem>(updated as unknown as Record<string, unknown>) : null;
    }
    const store = readLocalStore();
    const idx = store.experiences.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    store.experiences[idx] = { ...store.experiences[idx], ...data, id, updatedAt: nowIso() };
    writeLocalStore(store);
    return store.experiences[idx];
  },

  async deleteExperience(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return false;
      return Boolean(await ExperienceModel.findByIdAndDelete(id));
    }
    const store = readLocalStore();
    const prev = store.experiences.length;
    store.experiences = store.experiences.filter((e) => e.id !== id);
    if (store.experiences.length === prev) return false;
    writeLocalStore(store);
    return true;
  },

  // ---------------- Education ----------------
  async listEducation(): Promise<EducationItem[]> {
    if (isMongoConnected()) {
      const docs = await EducationModel.find().sort({ order: 1 }).lean();
      return docs.map((d) => mapDoc<EducationItem>(d as unknown as Record<string, unknown>));
    }
    return [...readLocalStore().education].sort((a, b) => a.order - b.order);
  },

  async createEducation(data: Omit<EducationItem, 'id'>): Promise<EducationItem> {
    if (isMongoConnected()) {
      const created = await EducationModel.create(data);
      return mapDoc<EducationItem>(created.toObject() as unknown as Record<string, unknown>);
    }
    const store = readLocalStore();
    const item: EducationItem = {
      ...data,
      id: genId(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.education.push(item);
    writeLocalStore(store);
    return item;
  },

  async updateEducation(id: string, data: Partial<EducationItem>): Promise<EducationItem | null> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return null;
      const updated = await EducationModel.findByIdAndUpdate(
        id,
        { $set: data },
        { new: true },
      ).lean();
      return updated ? mapDoc<EducationItem>(updated as unknown as Record<string, unknown>) : null;
    }
    const store = readLocalStore();
    const idx = store.education.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    store.education[idx] = { ...store.education[idx], ...data, id, updatedAt: nowIso() };
    writeLocalStore(store);
    return store.education[idx];
  },

  async deleteEducation(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return false;
      return Boolean(await EducationModel.findByIdAndDelete(id));
    }
    const store = readLocalStore();
    const prev = store.education.length;
    store.education = store.education.filter((e) => e.id !== id);
    if (store.education.length === prev) return false;
    writeLocalStore(store);
    return true;
  },

  // ---------------- Certifications ----------------
  async listCertifications(): Promise<CertificationItem[]> {
    if (isMongoConnected()) {
      const docs = await CertificationModel.find().sort({ order: 1, createdAt: -1 }).lean();
      return docs.map((d) =>
        normalizeCertificationRecord(d as unknown as Record<string, unknown>),
      );
    }
    return [...readLocalStore().certifications]
      .sort((a, b) => a.order - b.order)
      .map((item) => normalizeCertificationRecord(item as unknown as Record<string, unknown>));
  },

  async createCertification(data: Omit<CertificationItem, 'id'>): Promise<CertificationItem> {
    const cleanData: Omit<CertificationItem, 'id'> = {
      title: data.title,
      issuer: data.issuer,
      issuerLogo: data.issuerLogo ?? '',
      category: data.category?.trim() || 'Courses & Programs',
      issueDate: data.issueDate ?? '',
      credentialId: data.credentialId ?? '',
      credentialUrl: data.credentialUrl ?? '',
      imageUrl: data.imageUrl ?? '',
      description: data.description ?? '',
      verified: Boolean(data.verified),
      featured: Boolean(data.featured),
      order: typeof data.order === 'number' ? data.order : 0,
    };

    if (isMongoConnected()) {
      const created = await CertificationModel.create(cleanData);
      return mapDoc<CertificationItem>(created.toObject() as unknown as Record<string, unknown>);
    }
    const store = readLocalStore();
    const item: CertificationItem = {
      ...cleanData,
      id: genId(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.certifications.push(item);
    writeLocalStore(store);
    return item;
  },

  async updateCertification(
    id: string,
    data: Partial<CertificationItem>,
  ): Promise<CertificationItem | null> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return null;
      const updated = await CertificationModel.findByIdAndUpdate(
        id,
        { $set: data },
        { new: true },
      ).lean();
      if (!updated) return null;
      const mapped = mapDoc<CertificationItem>(updated as unknown as Record<string, unknown>);
      return {
        ...mapped,
        issuerLogo: mapped.issuerLogo ?? '',
        category: mapped.category?.trim() || 'Courses & Programs',
        credentialId: mapped.credentialId ?? '',
        verified: Boolean(mapped.verified),
        featured: Boolean(mapped.featured),
      };
    }
    const store = readLocalStore();
    const idx = store.certifications.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const prev = store.certifications[idx];
    store.certifications[idx] = {
      ...prev,
      ...data,
      issuerLogo: data.issuerLogo ?? prev.issuerLogo ?? '',
      category: (data.category ?? prev.category)?.trim() || 'Courses & Programs',
      credentialId: data.credentialId ?? prev.credentialId ?? '',
      verified: typeof data.verified === 'boolean' ? data.verified : Boolean(prev.verified),
      featured: typeof data.featured === 'boolean' ? data.featured : Boolean(prev.featured),
      id,
      updatedAt: nowIso(),
    };
    writeLocalStore(store);
    return store.certifications[idx];
  },

  async deleteCertification(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return false;
      return Boolean(await CertificationModel.findByIdAndDelete(id));
    }
    const store = readLocalStore();
    const prev = store.certifications.length;
    store.certifications = store.certifications.filter((c) => c.id !== id);
    if (store.certifications.length === prev) return false;
    writeLocalStore(store);
    return true;
  },

  // ---------------- Achievements ----------------
  async listAchievements(): Promise<AchievementItem[]> {
    if (isMongoConnected()) {
      const docs = await AchievementModel.find().sort({ order: 1, createdAt: -1 }).lean();
      return docs.map((d) => normalizeAchievementRecord(d as unknown as Record<string, unknown>));
    }
    return [...readLocalStore().achievements]
      .sort((a, b) => a.order - b.order)
      .map((item) => normalizeAchievementRecord(item as unknown as Record<string, unknown>));
  },

  async createAchievement(data: Omit<AchievementItem, 'id'>): Promise<AchievementItem> {
    if (isMongoConnected()) {
      const created = await AchievementModel.create(data);
      return mapDoc<AchievementItem>(created.toObject() as unknown as Record<string, unknown>);
    }
    const store = readLocalStore();
    const item: AchievementItem = {
      ...data,
      id: genId(),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.achievements.push(item);
    writeLocalStore(store);
    return item;
  },

  async updateAchievement(
    id: string,
    data: Partial<AchievementItem>,
  ): Promise<AchievementItem | null> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return null;
      const updated = await AchievementModel.findByIdAndUpdate(
        id,
        { $set: data },
        { new: true },
      ).lean();
      return updated
        ? mapDoc<AchievementItem>(updated as unknown as Record<string, unknown>)
        : null;
    }
    const store = readLocalStore();
    const idx = store.achievements.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    store.achievements[idx] = { ...store.achievements[idx], ...data, id, updatedAt: nowIso() };
    writeLocalStore(store);
    return store.achievements[idx];
  },

  async deleteAchievement(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return false;
      return Boolean(await AchievementModel.findByIdAndDelete(id));
    }
    const store = readLocalStore();
    const prev = store.achievements.length;
    store.achievements = store.achievements.filter((a) => a.id !== id);
    if (store.achievements.length === prev) return false;
    writeLocalStore(store);
    return true;
  },

  // ---------------- Contact Messages ----------------
  async createContactMessage(input: {
    name: string;
    email: string;
    subject: string;
    message: string;
    ipHash: string;
  }): Promise<ContactMessageItem> {
    if (isMongoConnected()) {
      const created = await ContactMessageModel.create({
        ...input,
        read: false,
      });
      return {
        id: String(created._id),
        name: created.name,
        email: created.email,
        subject: created.subject,
        message: created.message,
        read: created.read,
        createdAt: created.createdAt.toISOString(),
      };
    }
    const store = readLocalStore();
    const item: ContactMessageItem = {
      id: genId(),
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
      read: false,
      createdAt: nowIso(),
    };
    store.contactMessages.unshift(item);
    writeLocalStore(store);
    return item;
  },

  async listContactMessages(): Promise<ContactMessageItem[]> {
    if (isMongoConnected()) {
      const docs = await ContactMessageModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => ({
        id: String(d._id),
        name: d.name,
        email: d.email,
        subject: d.subject,
        message: d.message,
        read: Boolean(d.read),
        createdAt: new Date(d.createdAt).toISOString(),
      }));
    }
    return [...readLocalStore().contactMessages];
  },

  async markMessageRead(id: string, read: boolean): Promise<ContactMessageItem | null> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return null;
      const updated = await ContactMessageModel.findByIdAndUpdate(
        id,
        { $set: { read } },
        { new: true },
      ).lean();
      if (!updated) return null;
      return {
        id: String(updated._id),
        name: updated.name,
        email: updated.email,
        subject: updated.subject,
        message: updated.message,
        read: Boolean(updated.read),
        createdAt: new Date(updated.createdAt).toISOString(),
      };
    }
    const store = readLocalStore();
    const idx = store.contactMessages.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    store.contactMessages[idx] = { ...store.contactMessages[idx], read };
    writeLocalStore(store);
    return store.contactMessages[idx];
  },

  async deleteContactMessage(id: string): Promise<boolean> {
    if (isMongoConnected()) {
      if (!isValidObjectId(id)) return false;
      return Boolean(await ContactMessageModel.findByIdAndDelete(id));
    }
    const store = readLocalStore();
    const prev = store.contactMessages.length;
    store.contactMessages = store.contactMessages.filter((m) => m.id !== id);
    if (store.contactMessages.length === prev) return false;
    writeLocalStore(store);
    return true;
  },

  // ---------------- Overview ----------------
  async getAdminOverview(): Promise<AdminOverview> {
    const [portfolio, messages] = await Promise.all([
      this.getFullPortfolio(),
      this.listContactMessages(),
    ]);
    return {
      counts: {
        projects: portfolio.projects.length,
        skills: portfolio.skills.length,
        experiences: portfolio.experiences.length,
        education: portfolio.education.length,
        certifications: portfolio.certifications.length,
        achievements: portfolio.achievements.length,
        totalMessages: messages.length,
        unreadMessages: messages.filter((m) => !m.read).length,
      },
      storageMode: isMongoConnected() ? 'mongodb' : 'local',
      hasCustomResume: Boolean(portfolio.profile.resumeUrl),
      recentMessages: messages.slice(0, 5),
    };
  },
};
