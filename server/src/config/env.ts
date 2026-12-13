import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

// Ephemeral in-memory fallback when JWT_SECRET is not provided in environment
const ephemeralJwtSecret = crypto.randomBytes(32).toString('hex');

function parseOrigins(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

export const env = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  jwtSecret: (process.env.JWT_SECRET || '').trim() || ephemeralJwtSecret,
  hasConfiguredJwtSecret: Boolean((process.env.JWT_SECRET || '').trim()),
  allowedOrigins: [
    ...parseOrigins(process.env.CLIENT_URL),
    ...parseOrigins(process.env.APP_URL),
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
  ],
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPasswordHash: (process.env.ADMIN_PASSWORD_HASH || '').trim(),
};
