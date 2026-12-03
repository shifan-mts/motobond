#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config({ path: process.env.ENV_FILE || 'server/.env' });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is not set. Create server/.env first.');
  process.exit(1);
}

const outputDir = path.resolve(process.env.DUMP_DIR || 'dump');
const { EJSON } = mongoose.mongo.BSON;

await fs.mkdir(outputDir, { recursive: true });
await mongoose.connect(uri);

try {
  const collections = await mongoose.connection.db
    .listCollections({}, { nameOnly: true })
    .toArray();
  const names = collections
    .map((collection) => collection.name)
    .filter((name) => !name.startsWith('system.'))
    .sort();

  const manifest = { database: mongoose.connection.name, exportedAt: new Date().toISOString(), collections: {} };
  for (const name of names) {
    const docs = await mongoose.connection.db.collection(name).find({}).toArray();
    const relative = `${name}.json`;
    await fs.writeFile(
      path.join(outputDir, relative),
      `${EJSON.stringify(docs, { relaxed: false }, 2)}\n`,
      'utf8',
    );
    manifest.collections[name] = docs.length;
    console.log(`  ${name}: ${docs.length}`);
  }

  await fs.writeFile(path.join(outputDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`\nExported ${names.length} collections to ${outputDir}`);
} finally {
  await mongoose.disconnect();
}
