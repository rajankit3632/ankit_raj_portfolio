import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';

export const UPLOAD_ROOT = path.resolve(process.cwd(), 'server', 'uploads');
const IMAGE_DIR = path.resolve(UPLOAD_ROOT, 'images');
const RESUME_DIR = path.resolve(UPLOAD_ROOT, 'resume');

fs.mkdirSync(IMAGE_DIR, { recursive: true });
fs.mkdirSync(RESUME_DIR, { recursive: true });

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export function resolveSafeUploadPath(relativeUploadUrl: string): string | null {
  if (!relativeUploadUrl.startsWith('/uploads/')) return null;
  const rel = relativeUploadUrl.slice('/uploads/'.length);
  const resolved = path.resolve(UPLOAD_ROOT, rel);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    return null;
  }
  return resolved;
}

export const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(IMAGE_DIR, { recursive: true });
      cb(null, IMAGE_DIR);
    },
    filename: (_req, file, cb) => {
      const ext = ALLOWED_IMAGE_MIME[file.mimetype];
      if (!ext) {
        cb(new Error('Unsupported image format. Allowed: JPG, PNG, WebP.'), '');
        return;
      }
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images are allowed.'));
    }
  },
});

export const resumeUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(RESUME_DIR, { recursive: true });
      cb(null, RESUME_DIR);
    },
    filename: (_req, _file, cb) => {
      cb(null, `resume-${crypto.randomUUID()}.pdf`);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.mimetype === 'application/pdf' && ext === '.pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are accepted for resumes.'));
    }
  },
});
