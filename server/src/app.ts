import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.ts';
import { apiErrorHandler, apiNotFoundHandler } from './middleware/errorHandler.ts';
import { apiLimiter } from './middleware/rateLimit.ts';
import { UPLOAD_ROOT } from './middleware/upload.ts';
import { apiRouter } from './routes/index.ts';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Secure HTTP headers (frameguard disabled so preview embeds work safely)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // Strict origin CORS configuration (never wildcard '*' on authenticated endpoints)
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        const normalized = origin.replace(/\/$/, '');
        if (env.allowedOrigins.includes(normalized)) {
          callback(null, true);
          return;
        }
        // Allow same-deployment Cloud Run / Vercel preview origins when matching APP_URL host
        try {
          const reqHost = new URL(normalized).hostname;
          const allowedHosts = env.allowedOrigins
            .map((o) => {
              try {
                return new URL(o).hostname;
              } catch {
                return '';
              }
            })
            .filter(Boolean);
          if (allowedHosts.includes(reqHost)) {
            callback(null, true);
            return;
          }
        } catch {
          // Reject malformed origin
        }
        callback(null, false);
      },
      credentials: false,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Serve verified uploaded assets
  app.use(
    '/uploads',
    express.static(UPLOAD_ROOT, {
      dotfiles: 'deny',
      index: false,
      maxAge: '7d',
    }),
  );

  // Mount rate-limited REST API
  app.use('/api', apiLimiter, apiRouter);

  // Structured API 404 & error handlers (Mongoose, Multer, runtime errors)
  app.use(apiNotFoundHandler);
  app.use(apiErrorHandler);

  return app;
}
