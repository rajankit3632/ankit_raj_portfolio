import { Router } from 'express';
import { adminRouter } from './adminRoutes.ts';
import { authRouter } from './authRoutes.ts';
import { publicRouter } from './publicRoutes.ts';

export const apiRouter = Router();

apiRouter.use('/', publicRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/admin', adminRouter);
