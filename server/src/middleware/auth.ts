import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';

export interface AdminJwtPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin';
}

export interface AuthenticatedRequest extends Request {
  admin?: AdminJwtPayload;
}

export function signAdminToken(payload: AdminJwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: '8h',
    issuer: 'ankit-raj-portfolio',
  });
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token missing.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret, {
      issuer: 'ankit-raj-portfolio',
    }) as AdminJwtPayload;

    if (!decoded || decoded.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required.' });
      return;
    }

    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}
