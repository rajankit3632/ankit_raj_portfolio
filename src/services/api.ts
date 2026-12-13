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
} from '../types/portfolio';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const finalHeaders: Record<string, string> = {
    ...(headers as Record<string, string> | undefined),
  };

  if (!(rest.body instanceof FormData) && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }
  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(apiUrl(path), {
    ...rest,
    headers: finalHeaders,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      data?.error || `Request failed with status ${response.status}`,
      response.status,
    );
  }

  return data as T;
}

export const portfolioApi = {
  // Public endpoints
  getPortfolio: () => request<PortfolioPayload>('/api/portfolio'),

  getProfile: () => request<{ profile: ProfileData }>('/api/profile'),

  listProjects: () => request<{ projects: ProjectItem[] }>('/api/projects'),

  getProjectBySlug: (slug: string) =>
    request<{ project: ProjectItem }>(`/api/projects/${encodeURIComponent(slug)}`),

  listSkills: () => request<{ skills: SkillItem[] }>('/api/skills'),

  listExperiences: () => request<{ experiences: ExperienceItem[] }>('/api/experiences'),

  listEducation: () => request<{ education: EducationItem[] }>('/api/education'),

  listCertifications: () => request<{ certifications: CertificationItem[] }>('/api/certifications'),

  listAchievements: () => request<{ achievements: AchievementItem[] }>('/api/achievements'),

  submitContact: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
    website?: string;
  }) =>
    request<{ success: boolean; id: string; message: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getResumeDownloadUrl: () => apiUrl('/api/resume/download'),

  // Auth endpoints
  getAuthStatus: () =>
    request<{ initialized: boolean; envConfigured: boolean; storageMode: 'mongodb' | 'local' }>(
      '/api/auth/status',
    ),

  setupAdmin: (payload: { email: string; password: string; name?: string }) =>
    request<{
      token: string;
      admin: { id: string; email: string; name: string; role: 'admin' };
    }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginAdmin: (payload: { email: string; password: string }) =>
    request<{
      token: string;
      admin: { id: string; email: string; name: string; role: 'admin' };
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: (token: string) =>
    request<{ admin: { sub: string; email: string; name: string; role: 'admin' } }>(
      '/api/auth/me',
      { token },
    ),

  // Admin endpoints
  getOverview: (token: string) => request<AdminOverview>('/api/admin/overview', { token }),

  updateProfile: (token: string, payload: Omit<ProfileData, 'id' | 'resumeUrl' | 'resumeFileName' | 'hasCustomResume' | 'updatedAt'>) =>
    request<{ profile: ProfileData }>('/api/admin/profile', {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  createProject: (token: string, payload: Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'>) =>
    request<{ project: ProjectItem }>('/api/admin/projects', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  updateProject: (
    token: string,
    id: string,
    payload: Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ project: ProjectItem }>(`/api/admin/projects/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  deleteProject: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/api/admin/projects/${id}`, {
      method: 'DELETE',
      token,
    }),

  createSkill: (token: string, payload: Omit<SkillItem, 'id' | 'createdAt' | 'updatedAt'>) =>
    request<{ skill: SkillItem }>('/api/admin/skills', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  updateSkill: (
    token: string,
    id: string,
    payload: Omit<SkillItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ skill: SkillItem }>(`/api/admin/skills/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  deleteSkill: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/api/admin/skills/${id}`, {
      method: 'DELETE',
      token,
    }),

  createExperience: (
    token: string,
    payload: Omit<ExperienceItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ experience: ExperienceItem }>('/api/admin/experiences', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  updateExperience: (
    token: string,
    id: string,
    payload: Omit<ExperienceItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ experience: ExperienceItem }>(`/api/admin/experiences/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  deleteExperience: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/api/admin/experiences/${id}`, {
      method: 'DELETE',
      token,
    }),

  createEducation: (
    token: string,
    payload: Omit<EducationItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ education: EducationItem }>('/api/admin/education', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  updateEducation: (
    token: string,
    id: string,
    payload: Omit<EducationItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ education: EducationItem }>(`/api/admin/education/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  deleteEducation: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/api/admin/education/${id}`, {
      method: 'DELETE',
      token,
    }),

  createCertification: (
    token: string,
    payload: Omit<CertificationItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ certification: CertificationItem }>('/api/admin/certifications', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  updateCertification: (
    token: string,
    id: string,
    payload: Omit<CertificationItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ certification: CertificationItem }>(`/api/admin/certifications/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  deleteCertification: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/api/admin/certifications/${id}`, {
      method: 'DELETE',
      token,
    }),

  createAchievement: (
    token: string,
    payload: Omit<AchievementItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ achievement: AchievementItem }>('/api/admin/achievements', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  updateAchievement: (
    token: string,
    id: string,
    payload: Omit<AchievementItem, 'id' | 'createdAt' | 'updatedAt'>,
  ) =>
    request<{ achievement: AchievementItem }>(`/api/admin/achievements/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),

  deleteAchievement: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/api/admin/achievements/${id}`, {
      method: 'DELETE',
      token,
    }),

  listMessages: (token: string) =>
    request<{ messages: ContactMessageItem[] }>('/api/admin/messages', { token }),

  markMessageRead: (token: string, id: string, read: boolean) =>
    request<{ message: ContactMessageItem }>(`/api/admin/messages/${id}/read`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ read }),
    }),

  deleteMessage: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/api/admin/messages/${id}`, {
      method: 'DELETE',
      token,
    }),

  uploadImage: (token: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<{ url: string; filename: string; size: number }>('/api/admin/upload/image', {
      method: 'POST',
      token,
      body: formData,
    });
  },

  uploadResume: (token: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<{ url: string; fileName: string; profile: ProfileData }>(
      '/api/admin/upload/resume',
      {
        method: 'POST',
        token,
        body: formData,
      },
    );
  },

  deleteResume: (token: string) =>
    request<{ profile: ProfileData }>('/api/admin/upload/resume', {
      method: 'DELETE',
      token,
    }),
};
