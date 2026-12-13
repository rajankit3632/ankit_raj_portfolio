import type { AchievementItem, CertificateCategory, CertificationItem } from '../../types/portfolio';

export const CERTIFICATE_CATEGORY_OPTIONS: readonly CertificateCategory[] = [
  'Technical',
  'Hackathons',
  'Competitions',
  'Leadership',
  'Courses & Programs',
  'Workshops',
  'Other',
] as const;

export const VAULT_FILTER_CATEGORIES = ['All', ...CERTIFICATE_CATEGORY_OPTIONS] as const;
export type VaultFilterCategory = (typeof VAULT_FILTER_CATEGORIES)[number];
export type VaultSortOrder = 'newest' | 'oldest';
export type VaultViewMode = 'gallery' | 'timeline';

export interface CredentialRecord {
  id: string;
  sourceId: string;
  sourceKind: 'certification' | 'achievement';
  title: string;
  issuer: string;
  issuerLogo: string;
  category: CertificateCategory;
  issueDate: string;
  credentialId: string;
  credentialUrl: string;
  imageUrl: string;
  description: string;
  verified: boolean;
  featured: boolean;
  order: number;
  createdAt?: string;
}

export interface VaultStats {
  total: number;
  technical: number;
  competitionsAndHackathons: number;
  verified: number;
}

export function normalizeVaultCategory(
  rawCategory: string | undefined,
  sourceKind: 'certification' | 'achievement',
): CertificateCategory {
  const cleaned = (rawCategory || '').trim().toLowerCase();
  if (!cleaned) {
    return sourceKind === 'certification' ? 'Courses & Programs' : 'Other';
  }
  if (cleaned === 'technical' || cleaned.includes('tech') || cleaned.includes('cloud') || cleaned.includes('software')) {
    return 'Technical';
  }
  if (cleaned === 'hackathons' || cleaned.includes('hackathon')) {
    return 'Hackathons';
  }
  if (cleaned === 'competitions' || cleaned.includes('competition') || cleaned.includes('tournament') || cleaned.includes('contest')) {
    return 'Competitions';
  }
  if (cleaned === 'leadership' || cleaned.includes('leader') || cleaned.includes('campus')) {
    return 'Leadership';
  }
  if (
    cleaned === 'courses & programs' ||
    cleaned.includes('course') ||
    cleaned.includes('program') ||
    cleaned.includes('certification')
  ) {
    return 'Courses & Programs';
  }
  if (cleaned === 'workshops' || cleaned.includes('workshop') || cleaned.includes('bootcamp')) {
    return 'Workshops';
  }
  return 'Other';
}

const CERTIFICATE_IMAGE_FIELD_CANDIDATES = [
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

function extractImageString(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = extractImageString(item);
      if (found) return found;
    }
    return '';
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return (
      extractImageString(obj.secure_url) ||
      extractImageString(obj.url) ||
      extractImageString(obj.src) ||
      extractImageString(obj.path) ||
      ''
    );
  }
  return '';
}

export function normalizeCredentialImagePath(raw: string | undefined): string {
  if (!raw) return '';
  const cleaned = raw.replace(/\\/g, '/').trim();
  if (!cleaned) return '';

  // Support public Google Drive share links cleanly in <img> tags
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

export function resolveCredentialImageUrl(source: unknown): string {
  if (!source || typeof source !== 'object') return '';
  const record = source as Record<string, unknown>;
  for (const field of CERTIFICATE_IMAGE_FIELD_CANDIDATES) {
    const candidate = extractImageString(record[field]);
    if (candidate) {
      return normalizeCredentialImagePath(candidate);
    }
  }
  return '';
}

export function isSafeExternalHref(url: string | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('/assets/')
  ) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildCredentialRecords(
  certifications: CertificationItem[],
  achievements: AchievementItem[],
): CredentialRecord[] {
  const certRecords: CredentialRecord[] = certifications.map((c) => ({
    id: `cert-${c.id}`,
    sourceId: c.id,
    sourceKind: 'certification',
    title: c.title,
    issuer: c.issuer,
    issuerLogo: normalizeCredentialImagePath(c.issuerLogo),
    category: normalizeVaultCategory(c.category, 'certification'),
    issueDate: c.issueDate || '',
    credentialId: c.credentialId || '',
    credentialUrl: isSafeExternalHref(c.credentialUrl) ? c.credentialUrl.trim() : '',
    imageUrl: resolveCredentialImageUrl(c),
    description: c.description || '',
    // Never infer verification from credentialUrl; trust only the explicit verified boolean
    verified: Boolean(c.verified),
    featured: Boolean(c.featured),
    order: typeof c.order === 'number' ? c.order : 0,
    createdAt: c.createdAt,
  }));

  const achRecords: CredentialRecord[] = achievements.map((a) => ({
    id: `ach-${a.id}`,
    sourceId: a.id,
    sourceKind: 'achievement',
    title: a.title,
    issuer: a.organization,
    issuerLogo: '',
    category: normalizeVaultCategory(a.category, 'achievement'),
    issueDate: a.date || '',
    credentialId: '',
    credentialUrl: isSafeExternalHref(a.credentialUrl) ? a.credentialUrl.trim() : '',
    imageUrl: resolveCredentialImageUrl(a),
    description: a.description || '',
    verified: false,
    featured: false,
    order: typeof a.order === 'number' ? a.order + 100 : 100,
    createdAt: a.createdAt,
  }));

  return [...certRecords, ...achRecords];
}

export function parseCredentialTimestamp(record: CredentialRecord): number {
  const raw = record.issueDate.trim();
  if (raw) {
    // Handle formats like "Nov 2025", "November 2025", "2025-11", "2025"
    const direct = Date.parse(raw);
    if (!Number.isNaN(direct)) return direct;

    const yearMatch = raw.match(/\b(19|20)\d{2}\b/);
    if (yearMatch) {
      const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
      const lower = raw.toLowerCase();
      const monthIndex = monthNames.findIndex((m) => lower.includes(m));
      const year = Number(yearMatch[0]);
      return new Date(year, monthIndex >= 0 ? monthIndex : 0, 1).getTime();
    }
  }
  if (record.createdAt) {
    const createdTs = Date.parse(record.createdAt);
    if (!Number.isNaN(createdTs)) return createdTs;
  }
  return 0;
}

export function sortCredentialRecords(
  records: CredentialRecord[],
  sortOrder: VaultSortOrder,
): CredentialRecord[] {
  return [...records].sort((a, b) => {
    const aHasDate = Boolean(a.issueDate.trim());
    const bHasDate = Boolean(b.issueDate.trim());

    if (aHasDate && bHasDate) {
      const diff = parseCredentialTimestamp(b) - parseCredentialTimestamp(a);
      if (diff !== 0) return sortOrder === 'newest' ? diff : -diff;
    } else if (aHasDate !== bHasDate) {
      return sortOrder === 'newest' ? (aHasDate ? -1 : 1) : aHasDate ? 1 : -1;
    }

    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }

    return sortOrder === 'newest' ? a.order - b.order : b.order - a.order;
  });
}

export function extractCredentialYear(record: CredentialRecord): string {
  const match = record.issueDate.match(/\b(19|20)\d{2}\b/);
  if (match) return match[0];
  return 'Recorded Milestones';
}

export function computeVaultStats(records: CredentialRecord[]): VaultStats {
  return {
    total: records.length,
    technical: records.filter((r) => r.category === 'Technical').length,
    competitionsAndHackathons: records.filter(
      (r) => r.category === 'Competitions' || r.category === 'Hackathons',
    ).length,
    verified: records.filter((r) => r.verified).length,
  };
}

export function getIssuerInitials(issuer: string): string {
  const words = issuer
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
