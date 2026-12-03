import { execSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';

execSync('npm run build -w client', { stdio: 'inherit' });
rmSync('dist', { recursive: true, force: true });
cpSync('client/dist', 'dist', { recursive: true });
console.log('Build output copied to dist/');