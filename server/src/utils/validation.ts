import { z } from 'zod';

/**
 * Validates that a URL is either empty, a safe relative asset/upload path,
 * or a valid http/https URL (blocking javascript:, data:, vbscript: schemes).
 */
export function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/')
  ) {
    return !trimmed.includes('..') && !trimmed.includes('\\');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizePlainText(input: string): string {
  return input
    .replace(/\0/g, '')
    .replace(/[<>]/g, (char) => (char === '<' ? '&lt;' : '&gt;'))
    .trim();
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeUrl, { message: 'URL must use http://, https://, or a valid uploaded asset path' });

const stringListSchema = z
  .array(z.string().trim().min(1).max(300))
  .max(40)
  .default([]);

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Please provide a valid email address').max(180),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
  // Hidden anti-spam honeypot field (must remain empty for legitimate users)
  website: z.string().max(200).optional().default(''),
});

export const adminAuthSchema = z.object({
  email: z.string().trim().email('Valid email required').max(180),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  name: z.string().trim().min(2).max(100).optional(),
});

export function formatZodError(error: {
  issues?: ReadonlyArray<{ message: string; path: ReadonlyArray<PropertyKey> }>;
}): { error: string; details: Array<{ field: string; message: string }> } {
  const details = (error.issues || []).map((issue) => ({
    field: issue.path.map(String).join('.'),
    message: issue.message,
  }));
  return {
    error: details[0]?.message || 'Invalid request payload.',
    details,
  };
}

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  headline: z.string().trim().min(2).max(200),
  intro: z.string().trim().min(10).max(600),
  aboutSummary: z.array(z.string().trim().min(1).max(1200)).max(10),
  aboutFocusAreas: stringListSchema,
  email: z.string().trim().email().max(180),
  location: z.string().trim().max(120).default(''),
  university: z.string().trim().min(2).max(160),
  degree: z.string().trim().min(2).max(160),
  graduationYear: z.string().trim().min(2).max(40),
  stage: z.string().trim().min(2).max(100),
  avatarUrl: safeUrlSchema.default(''),
  socialLinks: z.object({
    github: safeUrlSchema.default(''),
    linkedin: safeUrlSchema.default(''),
    email: z.string().trim().email().max(180),
    website: safeUrlSchema.optional().default(''),
  }),
});

export const projectSchema = z.object({
  slug: z.string().trim().max(100).optional(),
  title: z.string().trim().min(2).max(160),
  shortDescription: z.string().trim().min(10).max(500),
  fullDescription: z.string().trim().min(10).max(4000),
  category: z.string().trim().min(2).max(80).default('Web Application'),
  technologies: stringListSchema,
  features: stringListSchema,
  imageUrl: safeUrlSchema.default(''),
  liveUrl: safeUrlSchema.default(''),
  githubUrl: safeUrlSchema.default(''),
  featured: z.boolean().default(true),
  order: z.number().int().min(0).max(999).default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().min(2).max(100),
  order: z.number().int().min(0).max(999).default(0),
});

export const experienceSchema = z.object({
  organization: z.string().trim().min(2).max(160),
  role: z.string().trim().min(2).max(160),
  type: z.enum(['leadership', 'program', 'internship', 'employment']).default('leadership'),
  startDate: z.string().trim().max(60).default(''),
  endDate: z.string().trim().max(60).default(''),
  current: z.boolean().default(false),
  description: z.string().trim().min(5).max(2000),
  responsibilities: stringListSchema,
  skillsDeveloped: stringListSchema,
  logoUrl: safeUrlSchema.default(''),
  order: z.number().int().min(0).max(999).default(0),
});

export const educationSchema = z.object({
  institution: z.string().trim().min(2).max(180),
  degree: z.string().trim().min(2).max(180),
  department: z.string().trim().min(2).max(180),
  duration: z.string().trim().min(2).max(60),
  description: z.string().trim().max(2000).default(''),
  highlights: stringListSchema,
  order: z.number().int().min(0).max(999).default(0),
});

export const certificationSchema = z.object({
  title: z.string().trim().min(2).max(180),
  issuer: z.string().trim().min(2).max(160),
  issuerLogo: safeUrlSchema.default(''),
  category: z.string().trim().min(2).max(80).default('Courses & Programs'),
  issueDate: z.string().trim().max(60).default(''),
  credentialId: z.string().trim().max(120).default(''),
  credentialUrl: safeUrlSchema.default(''),
  imageUrl: safeUrlSchema.default(''),
  description: z.string().trim().max(1500).default(''),
  verified: z.boolean().default(false),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).max(999).default(0),
});

export const achievementSchema = z.object({
  title: z.string().trim().min(2).max(200),
  organization: z.string().trim().min(2).max(160),
  date: z.string().trim().max(60).default(''),
  category: z.string().trim().max(80).default('Technical'),
  description: z.string().trim().max(1500).default(''),
  credentialUrl: safeUrlSchema.default(''),
  imageUrl: safeUrlSchema.default(''),
  order: z.number().int().min(0).max(999).default(0),
});
