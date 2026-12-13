import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { isMongoConnected } from '../config/db.ts';
import { env } from '../config/env.ts';
import { signAdminToken, type AuthenticatedRequest } from '../middleware/auth.ts';
import { repository } from '../services/repository.ts';
import { adminAuthSchema, formatZodError, sanitizePlainText } from '../utils/validation.ts';

export async function getAuthStatus(_req: Request, res: Response): Promise<void> {
  try {
    const envConfigured = Boolean(env.adminEmail && env.adminPasswordHash);
    const storedAdmin = await repository.getStoredAdmin();
    res.json({
      initialized: envConfigured || Boolean(storedAdmin),
      envConfigured,
      storageMode: isMongoConnected() ? 'mongodb' : 'local',
    });
  } catch (error) {
    console.error('[Auth] Status check failed:', error);
    res.status(500).json({ error: 'Unable to check authentication status.' });
  }
}

export async function setupInitialAdmin(req: Request, res: Response): Promise<void> {
  try {
    if (env.adminEmail && env.adminPasswordHash) {
      res.status(403).json({
        error: 'Administrator credentials are already configured via environment variables.',
      });
      return;
    }

    const existing = await repository.getStoredAdmin();
    if (existing) {
      res.status(403).json({
        error: 'Administrator account has already been initialized. Public registration is disabled.',
      });
      return;
    }

    const parsed = adminAuthSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const created = await repository.createInitialAdmin({
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      name: sanitizePlainText(parsed.data.name || 'Ankit Raj'),
    });

    if (!created) {
      res.status(403).json({ error: 'Administrator account already exists.' });
      return;
    }

    const token = signAdminToken({
      sub: created.id,
      email: created.email,
      name: created.name,
      role: 'admin',
    });

    res.status(201).json({
      token,
      admin: {
        id: created.id,
        email: created.email,
        name: created.name,
        role: created.role,
      },
    });
  } catch (error) {
    console.error('[Auth] Initial admin setup failed:', error);
    res.status(500).json({ error: 'Failed to initialize administrator account.' });
  }
}

export async function loginAdmin(req: Request, res: Response): Promise<void> {
  try {
    const parsed = adminAuthSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(formatZodError(parsed.error));
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const password = parsed.data.password;

    // Environment-configured owner credentials always take precedence when present
    if (env.adminEmail && env.adminPasswordHash) {
      const emailMatches = email === env.adminEmail;
      const passwordMatches = await bcrypt.compare(password, env.adminPasswordHash);
      if (!emailMatches || !passwordMatches) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const token = signAdminToken({
        sub: 'env-admin',
        email: env.adminEmail,
        name: 'Ankit Raj',
        role: 'admin',
      });
      res.json({
        token,
        admin: {
          id: 'env-admin',
          email: env.adminEmail,
          name: 'Ankit Raj',
          role: 'admin',
        },
      });
      return;
    }

    const storedAdmin = await repository.getStoredAdmin();
    if (!storedAdmin) {
      res.status(403).json({
        error: 'No administrator account configured yet. Complete initial setup first.',
      });
      return;
    }

    const emailMatches = storedAdmin.email.toLowerCase() === email;
    const passwordMatches = await bcrypt.compare(password, storedAdmin.passwordHash);
    if (!emailMatches || !passwordMatches) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signAdminToken({
      sub: storedAdmin.id,
      email: storedAdmin.email,
      name: storedAdmin.name,
      role: 'admin',
    });

    res.json({
      token,
      admin: {
        id: storedAdmin.id,
        email: storedAdmin.email,
        name: storedAdmin.name,
        role: storedAdmin.role,
      },
    });
  } catch (error) {
    console.error('[Auth] Login failed:', error);
    res.status(500).json({ error: 'Authentication failed.' });
  }
}

export function getCurrentAdmin(req: AuthenticatedRequest, res: Response): void {
  res.json({ admin: req.admin });
}
