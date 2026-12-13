import { Router } from 'express';
import { submitContactMessage } from '../controllers/contactController.ts';
import {
  downloadResume,
  getFullPortfolio,
  getHealth,
  getProfile,
  getProjectBySlug,
  listAchievements,
  listCertifications,
  listEducation,
  listExperiences,
  listProjects,
  listSkills,
} from '../controllers/portfolioController.ts';
import { contactLimiter } from '../middleware/rateLimit.ts';

export const publicRouter = Router();

// Health & Aggregated Portfolio
publicRouter.get('/health', getHealth);
publicRouter.get('/portfolio', getFullPortfolio);

// Granular Read-Only Resource Endpoints
publicRouter.get('/profile', getProfile);
publicRouter.get('/projects', listProjects);
publicRouter.get('/projects/:slug', getProjectBySlug);
publicRouter.get('/skills', listSkills);
publicRouter.get('/experiences', listExperiences);
publicRouter.get('/education', listEducation);
publicRouter.get('/certifications', listCertifications);
publicRouter.get('/achievements', listAchievements);

// Dynamic or Custom PDF Resume Download
publicRouter.get('/resume/download', downloadResume);

// Public Contact Submission (Rate-Limited + Validated + Anti-Spam Honeypot)
publicRouter.post('/contact', contactLimiter, submitContactMessage);
