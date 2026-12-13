import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';

export function apiNotFoundHandler(req: Request, res: Response, next: NextFunction): void {
  if (!req.path.startsWith('/api')) {
    next();
    return;
  }
  res.status(404).json({ error: `API route not found: ${req.method} ${req.path}` });
}

export function apiErrorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.path.startsWith('/api')) {
    next(err);
    return;
  }

  if (err instanceof multer.MulterError) {
    res.status(400).json({ error: `Upload error: ${err.message}` });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const first = Object.values(err.errors)[0];
    res.status(400).json({ error: first?.message || 'Database validation error.' });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({ error: 'Invalid resource identifier format.' });
    return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    res.status(409).json({ error: 'A record with that unique identifier already exists.' });
    return;
  }

  if (err instanceof Error) {
    const status = err.message.toLowerCase().includes('only ') ? 400 : 500;
    res.status(status).json({ error: err.message });
    return;
  }

  res.status(500).json({ error: 'An unexpected server error occurred.' });
}
