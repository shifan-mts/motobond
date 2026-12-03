import { execSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

execSync('npm run build -w client', { stdio: 'inherit', cwd: rootDir });
rmSync(path.join(rootDir, 'dist'), { recursive: true, force: true });
cpSync(path.join(rootDir, 'client/dist'), path.join(rootDir, 'dist'), { recursive: true });
console.log('Build output copied to dist/');