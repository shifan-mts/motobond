import { connectDB, disconnectDB } from '../src/config/db.js';
import { seedDatabase } from '../seed/index.js';

async function main() {
  await connectDB();
  try {
    await seedDatabase({ log: true });
  } finally {
    await disconnectDB();
  }
}

main().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});
