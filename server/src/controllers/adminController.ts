import fs from 'fs';
import type { Request, Response } from 'express';
import { resolveSafeUploadPath } from '../middleware/upload.ts';
import { repository } from '../services/repository.ts';
import {
  achievementSchema,
  certificationSchema,
  educationSchema,
  experienceSchema,
  formatZodError,
  profileUpdateSchema,
  projectSchema,
  skillSchema,
} from '../utils/validation.ts';

export async function getAdminOverview(_req: Request, res: Response): Promise<void> {
  try {
    const overview = await repository.getAdminOverview();
    res.json(overview);
  } catch (error) {
    console.error('[Admin] Overview failed:', error);
    res.status(500).json({ error: 'Failed to load dashboard overview.' });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  try {
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const updated = await repository.updateProfile(parsed.data);
    res.json({ profile: updated });
  } catch (error) {
    console.error('[Admin] Profile update failed:', error);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
}

// ---------------- Projects ----------------

export async function createProject(req: Request, res: Response): Promise<void> {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const project = await repository.createProject({
      ...parsed.data,
      slug: parsed.data.slug || parsed.data.title,
    });
    res.status(201).json({ project });
  } catch (error) {
    console.error('[Admin] Create project failed:', error);
    res.status(500).json({ error: 'Failed to create project.' });
  }
}

export async function updateProject(req: Request, res: Response): Promise<void> {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const project = await repository.updateProject(String(req.params.id), parsed.data);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ project });
  } catch (error) {
    console.error('[Admin] Update project failed:', error);
    res.status(500).json({ error: 'Failed to update project.' });
  }
}

export async function deleteProject(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await repository.deleteProject(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('[Admin] Delete project failed:', error);
    res.status(500).json({ error: 'Failed to delete project.' });
  }
}

// ---------------- Skills ----------------

export async function createSkill(req: Request, res: Response): Promise<void> {
  try {
    const parsed = skillSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const skill = await repository.createSkill(parsed.data);
    res.status(201).json({ skill });
  } catch (error) {
    console.error('[Admin] Create skill failed:', error);
    res.status(500).json({ error: 'Failed to create skill.' });
  }
}

export async function updateSkill(req: Request, res: Response): Promise<void> {
  try {
    const parsed = skillSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const skill = await repository.updateSkill(String(req.params.id), parsed.data);
    if (!skill) {
      res.status(404).json({ error: 'Skill not found.' });
      return;
    }
    res.json({ skill });
  } catch (error) {
    console.error('[Admin] Update skill failed:', error);
    res.status(500).json({ error: 'Failed to update skill.' });
  }
}

export async function deleteSkill(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await repository.deleteSkill(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Skill not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('[Admin] Delete skill failed:', error);
    res.status(500).json({ error: 'Failed to delete skill.' });
  }
}

// ---------------- Experiences ----------------

export async function createExperience(req: Request, res: Response): Promise<void> {
  try {
    const parsed = experienceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const experience = await repository.createExperience(parsed.data);
    res.status(201).json({ experience });
  } catch (error) {
    console.error('[Admin] Create experience failed:', error);
    res.status(500).json({ error: 'Failed to create experience entry.' });
  }
}

export async function updateExperience(req: Request, res: Response): Promise<void> {
  try {
    const parsed = experienceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const experience = await repository.updateExperience(String(req.params.id), parsed.data);
    if (!experience) {
      res.status(404).json({ error: 'Experience entry not found.' });
      return;
    }
    res.json({ experience });
  } catch (error) {
    console.error('[Admin] Update experience failed:', error);
    res.status(500).json({ error: 'Failed to update experience entry.' });
  }
}

export async function deleteExperience(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await repository.deleteExperience(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Experience entry not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('[Admin] Delete experience failed:', error);
    res.status(500).json({ error: 'Failed to delete experience entry.' });
  }
}

// ---------------- Education ----------------

export async function createEducation(req: Request, res: Response): Promise<void> {
  try {
    const parsed = educationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const education = await repository.createEducation(parsed.data);
    res.status(201).json({ education });
  } catch (error) {
    console.error('[Admin] Create education failed:', error);
    res.status(500).json({ error: 'Failed to create education entry.' });
  }
}

export async function updateEducation(req: Request, res: Response): Promise<void> {
  try {
    const parsed = educationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const education = await repository.updateEducation(String(req.params.id), parsed.data);
    if (!education) {
      res.status(404).json({ error: 'Education entry not found.' });
      return;
    }
    res.json({ education });
  } catch (error) {
    console.error('[Admin] Update education failed:', error);
    res.status(500).json({ error: 'Failed to update education entry.' });
  }
}

export async function deleteEducation(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await repository.deleteEducation(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Education entry not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('[Admin] Delete education failed:', error);
    res.status(500).json({ error: 'Failed to delete education entry.' });
  }
}

// ---------------- Certifications ----------------

export async function createCertification(req: Request, res: Response): Promise<void> {
  try {
    const parsed = certificationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const certification = await repository.createCertification(parsed.data);
    res.status(201).json({ certification });
  } catch (error) {
    console.error('[Admin] Create certification failed:', error);
    res.status(500).json({ error: 'Failed to create certification.' });
  }
}

export async function updateCertification(req: Request, res: Response): Promise<void> {
  try {
    const parsed = certificationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const certification = await repository.updateCertification(String(req.params.id), parsed.data);
    if (!certification) {
      res.status(404).json({ error: 'Certification not found.' });
      return;
    }
    res.json({ certification });
  } catch (error) {
    console.error('[Admin] Update certification failed:', error);
    res.status(500).json({ error: 'Failed to update certification.' });
  }
}

export async function deleteCertification(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await repository.deleteCertification(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Certification not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('[Admin] Delete certification failed:', error);
    res.status(500).json({ error: 'Failed to delete certification.' });
  }
}

// ---------------- Achievements ----------------

export async function createAchievement(req: Request, res: Response): Promise<void> {
  try {
    const parsed = achievementSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const achievement = await repository.createAchievement(parsed.data);
    res.status(201).json({ achievement });
  } catch (error) {
    console.error('[Admin] Create achievement failed:', error);
    res.status(500).json({ error: 'Failed to create achievement.' });
  }
}

export async function updateAchievement(req: Request, res: Response): Promise<void> {
  try {
    const parsed = achievementSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }
    const achievement = await repository.updateAchievement(String(req.params.id), parsed.data);
    if (!achievement) {
      res.status(404).json({ error: 'Achievement not found.' });
      return;
    }
    res.json({ achievement });
  } catch (error) {
    console.error('[Admin] Update achievement failed:', error);
    res.status(500).json({ error: 'Failed to update achievement.' });
  }
}

export async function deleteAchievement(req: Request, res: Response): Promise<void> {
  try {
    const deleted = await repository.deleteAchievement(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Achievement not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('[Admin] Delete achievement failed:', error);
    res.status(500).json({ error: 'Failed to delete achievement.' });
  }
}

// ---------------- Secure File Uploads ----------------

export function uploadImage(req: Request, res: Response): void {
  if (!req.file) {
    res.status(400).json({ error: 'No image file provided.' });
    return;
  }
  res.status(201).json({
    url: `/uploads/images/${req.file.filename}`,
    filename: req.file.filename,
    size: req.file.size,
  });
}

export async function uploadResume(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No PDF file provided.' });
      return;
    }

    // Clean up previous uploaded resume safely inside UPLOAD_ROOT
    const existingProfile = await repository.getProfile();
    if (existingProfile.resumeUrl) {
      const oldPath = resolveSafeUploadPath(existingProfile.resumeUrl);
      if (oldPath && fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    const cleanOriginal =
      req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_') || 'Ankit_Raj_Resume.pdf';
    const url = `/uploads/resume/${req.file.filename}`;
    const profile = await repository.updateProfile({
      resumeUrl: url,
      resumeFileName: cleanOriginal,
    });

    res.status(201).json({
      url,
      fileName: cleanOriginal,
      profile,
    });
  } catch (error) {
    console.error('[Admin] Resume upload failed:', error);
    res.status(500).json({ error: 'Failed to save uploaded resume.' });
  }
}

export async function deleteResume(_req: Request, res: Response): Promise<void> {
  try {
    const existingProfile = await repository.getProfile();
    if (existingProfile.resumeUrl) {
      const oldPath = resolveSafeUploadPath(existingProfile.resumeUrl);
      if (oldPath && fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }
    const profile = await repository.updateProfile({
      resumeUrl: '',
      resumeFileName: 'Ankit_Raj_Resume.pdf',
    });
    res.json({ profile });
  } catch (error) {
    console.error('[Admin] Resume removal failed:', error);
    res.status(500).json({ error: 'Failed to reset resume.' });
  }
}
