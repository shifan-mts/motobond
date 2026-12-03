#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: process.env.ENV_FILE || 'server/.env' });

const required = ['MONGODB_URI', 'PORT'];
const base = (process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/+$/, '');
const checks = [];

function check(name, ok, detail = '') {
  checks.push({ name, ok, detail });
}

for (const key of required) {
  const value = process.env[key];
  check(`env ${key}`, Boolean(value), value ? 'set' : 'missing');
}
if (process.env.MONGODB_URI) {
  check(
    'database is not localhost',
    !/127\.0\.0\.1|localhost/.test(process.env.MONGODB_URI),
    process.env.MONGODB_URI.startsWith('mongodb+srv') ? 'Atlas URI' : 'non-local URI',
  );
}
const dist = path.resolve('client/dist/index.html');
check('production build exists', fs.existsSync(dist), dist);

if (process.env.SKIP_HEALTH !== '1') {
  try {
    const response = await fetch(`${base}/api/health`);
    const body = await response.json();
    check('health endpoint', response.ok && body.status === 'ok' && body.db === 'up', `${base}/api/health`);
  } catch (error) {
    check('health endpoint', false, error.message);
  }
}

for (const item of checks) {
  console.log(`${item.ok ? 'PASS' : 'WARN'}  ${item.name}${item.detail ? ` — ${item.detail}` : ''}`);
}

const hardFailures = checks.filter((item) => !item.ok && !item.name.startsWith('database is not localhost'));
if (hardFailures.length > 0) {
  console.error(`\n${hardFailures.length} pre-deploy check(s) failed.`);
  process.exitCode = 1;
} else {
  console.log('\nPre-deploy checks completed.');
}
