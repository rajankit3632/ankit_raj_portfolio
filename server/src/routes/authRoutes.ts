import { Router } from 'express';
import {
  getAuthStatus,
  getCurrentAdmin,
  loginAdmin,
  setupInitialAdmin,
} from '../controllers/authController.ts';
import { requireAdmin } from '../middleware/auth.ts';
import { authLimiter } from '../middleware/rateLimit.ts';

export const authRouter = Router();

authRouter.get('/status', getAuthStatus);
authRouter.post('/setup', authLimiter, setupInitialAdmin);
authRouter.post('/login', authLimiter, loginAdmin);
authRouter.get('/me', requireAdmin, getCurrentAdmin);
