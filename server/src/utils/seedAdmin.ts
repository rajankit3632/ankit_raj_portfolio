import bcrypt from 'bcryptjs';
import { connectDatabase, isMongoConnected } from '../config/db.ts';
import { env } from '../config/env.ts';
import { AdminModel } from '../models/index.ts';

async function main() {
  const args = process.argv.slice(2);
  const hashIndex = args.indexOf('--hash');

  if (hashIndex !== -1) {
    const plain = args[hashIndex + 1];
    if (!plain || plain.length < 8) {
      console.error('Usage: npm run seed:admin -- --hash "YourStrongPassword123!" (min 8 chars)');
      process.exit(1);
    }
    const hash = await bcrypt.hash(plain, 12);
    console.log('\nGenerated bcrypt password hash for ADMIN_PASSWORD_HASH:\n');
    console.log(hash);
    console.log('\nAdd this value to your server .env or hosting environment secrets.');
    process.exit(0);
  }

  if (!env.mongodbUri) {
    console.error('MONGODB_URI is required to seed an admin user directly into MongoDB.');
    console.error('Tip: run `npm run seed:admin -- --hash "YourPassword"` to generate a hash.');
    process.exit(1);
  }

  if (!env.adminEmail || !env.adminPasswordHash) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH in your environment before seeding.');
    process.exit(1);
  }

  await connectDatabase();
  if (!isMongoConnected()) {
    console.error('Could not connect to MongoDB.');
    process.exit(1);
  }

  await AdminModel.findOneAndUpdate(
    { email: env.adminEmail.toLowerCase() },
    {
      $set: {
        email: env.adminEmail.toLowerCase(),
        passwordHash: env.adminPasswordHash,
        name: 'Ankit Raj',
        role: 'admin',
      },
    },
    { upsert: true, new: true },
  );

  console.log(`Admin account ensured in MongoDB for ${env.adminEmail}.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Admin seed failed:', err);
  process.exit(1);
});
