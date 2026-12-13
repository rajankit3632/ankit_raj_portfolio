import { Router } from 'express';
import {
  createAchievement,
  createCertification,
  createEducation,
  createExperience,
  createProject,
  createSkill,
  deleteAchievement,
  deleteCertification,
  deleteEducation,
  deleteExperience,
  deleteProject,
  deleteResume,
  deleteSkill,
  getAdminOverview,
  updateAchievement,
  updateCertification,
  updateEducation,
  updateExperience,
  updateProfile,
  updateProject,
  updateSkill,
  uploadImage,
  uploadResume,
} from '../controllers/adminController.ts';
import {
  deleteContactMessage,
  listContactMessages,
  markContactMessageRead,
} from '../controllers/contactController.ts';
import { requireAdmin } from '../middleware/auth.ts';
import { imageUpload, resumeUpload } from '../middleware/upload.ts';

export const adminRouter = Router();

// Enforce owner-only JWT authentication across every admin route
adminRouter.use(requireAdmin);

// Dashboard Overview & Profile
adminRouter.get('/overview', getAdminOverview);
adminRouter.put('/profile', updateProfile);

// Projects CRUD
adminRouter.post('/projects', createProject);
adminRouter.put('/projects/:id', updateProject);
adminRouter.delete('/projects/:id', deleteProject);

// Skills CRUD
adminRouter.post('/skills', createSkill);
adminRouter.put('/skills/:id', updateSkill);
adminRouter.delete('/skills/:id', deleteSkill);

// Experience CRUD
adminRouter.post('/experiences', createExperience);
adminRouter.put('/experiences/:id', updateExperience);
adminRouter.delete('/experiences/:id', deleteExperience);

// Education CRUD
adminRouter.post('/education', createEducation);
adminRouter.put('/education/:id', updateEducation);
adminRouter.delete('/education/:id', deleteEducation);

// Certifications CRUD
adminRouter.post('/certifications', createCertification);
adminRouter.put('/certifications/:id', updateCertification);
adminRouter.delete('/certifications/:id', deleteCertification);

// Achievements CRUD
adminRouter.post('/achievements', createAchievement);
adminRouter.put('/achievements/:id', updateAchievement);
adminRouter.delete('/achievements/:id', deleteAchievement);

// Contact Messages Inbox
adminRouter.get('/messages', listContactMessages);
adminRouter.patch('/messages/:id/read', markContactMessageRead);
adminRouter.delete('/messages/:id', deleteContactMessage);

// Secure Asset & Resume Uploads
adminRouter.post('/upload/image', imageUpload.single('file'), uploadImage);
adminRouter.post('/upload/resume', resumeUpload.single('file'), uploadResume);
adminRouter.delete('/upload/resume', deleteResume);
