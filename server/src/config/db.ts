import mongoose from 'mongoose';
import { env } from './env.ts';

// Guard Mongoose query filters against NoSQL operator injection
mongoose.set('sanitizeFilter', true);
mongoose.set('strictQuery', true);

let mongoConnected = false;

mongoose.connection.on('connected', () => {
  mongoConnected = true;
});

mongoose.connection.on('disconnected', () => {
  mongoConnected = false;
});

mongoose.connection.on('error', (err) => {
  mongoConnected = false;
  console.warn('[DB] Mongoose connection error:', err instanceof Error ? err.message : String(err));
});

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export async function connectDatabase(): Promise<boolean> {
  if (!env.mongodbUri) {
    console.info('[DB] MONGODB_URI not configured; using local server persistent store.');
    mongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    console.info('[DB] Connected to MongoDB via Mongoose.');
    return true;
  } catch (error) {
    mongoConnected = false;
    console.warn(
      '[DB] Could not connect to MongoDB; falling back to local server persistent store.',
      error instanceof Error ? error.message : String(error),
    );
    return false;
  }
}
