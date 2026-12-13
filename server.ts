import fs from 'fs';
import path from 'path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createApp } from './server/src/app.ts';
import { connectDatabase } from './server/src/config/db.ts';
import { env } from './server/src/config/env.ts';
import { ensureSeededData } from './server/src/services/repository.ts';

async function startServer() {
  await connectDatabase();
  await ensureSeededData();

  const app = createApp();
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!env.isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.json({
        name: 'Ankit Raj Portfolio API',
        status: 'running',
        health: '/api/health',
      });
    });
  }

  app.listen(env.port, '0.0.0.0', () => {
    console.info(`[Server] Listening on http://0.0.0.0:${env.port} (${env.nodeEnv})`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
