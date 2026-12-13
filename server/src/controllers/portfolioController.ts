import fs from 'fs';
import type { Request, Response } from 'express';
import { isMongoConnected } from '../config/db.ts';
import { resolveSafeUploadPath } from '../middleware/upload.ts';
import { repository } from '../services/repository.ts';
import { generatePortfolioResumePdf } from '../utils/resumePdf.ts';

export function getHealth(_req: Request, res: Response): void {
  res.json({
    status: 'ok',
    storage: isMongoConnected() ? 'mongodb' : 'local',
    timestamp: new Date().toISOString(),
  });
}

export async function getFullPortfolio(_req: Request, res: Response): Promise<void> {
  try {
    const payload = await repository.getFullPortfolio();
    res.json(payload);
  } catch (error) {
    console.error('[API] Failed to load portfolio:', error);
    res.status(500).json({ error: 'Unable to load portfolio data right now.' });
  }
}

export async function getProfile(_req: Request, res: Response): Promise<void> {
  try {
    const profile = await repository.getProfile();
    res.json({ profile });
  } catch (error) {
    console.error('[API] Failed to load profile:', error);
    res.status(500).json({ error: 'Unable to load profile.' });
  }
}

export async function listProjects(_req: Request, res: Response): Promise<void> {
  try {
    const projects = await repository.listProjects();
    res.json({ projects });
  } catch (error) {
    console.error('[API] Failed to list projects:', error);
    res.status(500).json({ error: 'Unable to load projects.' });
  }
}

export async function getProjectBySlug(req: Request, res: Response): Promise<void> {
  try {
    const slug = String(req.params.slug || '').trim();
    if (!slug || slug.length > 120) {
      res.status(400).json({ error: 'Invalid project identifier.' });
      return;
    }
    const project = await repository.getProjectBySlug(slug);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ project });
  } catch (error) {
    console.error('[API] Failed to fetch project:', error);
    res.status(500).json({ error: 'Unable to load project details.' });
  }
}

export async function listSkills(_req: Request, res: Response): Promise<void> {
  try {
    const skills = await repository.listSkills();
    res.json({ skills });
  } catch (error) {
    console.error('[API] Failed to list skills:', error);
    res.status(500).json({ error: 'Unable to load skills.' });
  }
}

export async function listExperiences(_req: Request, res: Response): Promise<void> {
  try {
    const experiences = await repository.listExperiences();
    res.json({ experiences });
  } catch (error) {
    console.error('[API] Failed to list experiences:', error);
    res.status(500).json({ error: 'Unable to load experiences.' });
  }
}

export async function listEducation(_req: Request, res: Response): Promise<void> {
  try {
    const education = await repository.listEducation();
    res.json({ education });
  } catch (error) {
    console.error('[API] Failed to list education:', error);
    res.status(500).json({ error: 'Unable to load education records.' });
  }
}

export async function listCertifications(_req: Request, res: Response): Promise<void> {
  try {
    const certifications = await repository.listCertifications();
    res.json({ certifications });
  } catch (error) {
    console.error('[API] Failed to list certifications:', error);
    res.status(500).json({ error: 'Unable to load certifications.' });
  }
}

export async function listAchievements(_req: Request, res: Response): Promise<void> {
  try {
    const achievements = await repository.listAchievements();
    res.json({ achievements });
  } catch (error) {
    console.error('[API] Failed to list achievements:', error);
    res.status(500).json({ error: 'Unable to load achievements.' });
  }
}

export async function downloadResume(_req: Request, res: Response): Promise<void> {
  try {
    const portfolio = await repository.getFullPortfolio();
    const safeDownloadName =
      (portfolio.profile.resumeFileName || 'Ankit_Raj_Resume.pdf').replace(
        /[^a-zA-Z0-9._-]/g,
        '_',
      ) || 'Ankit_Raj_Resume.pdf';

    if (portfolio.profile.resumeUrl) {
      const safePath = resolveSafeUploadPath(portfolio.profile.resumeUrl);
      if (safePath && fs.existsSync(safePath)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
        fs.createReadStream(safePath).pipe(res);
        return;
      }
    }

    const generatedPdf = generatePortfolioResumePdf(portfolio);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
    res.send(generatedPdf);
  } catch (error) {
    console.error('[API] Resume download failed:', error);
    res.status(500).json({ error: 'Unable to generate or download resume right now.' });
  }
}
