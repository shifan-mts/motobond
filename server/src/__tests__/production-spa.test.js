import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../app.js';

let distDir;

beforeAll(() => {
  distDir = fs.mkdtempSync(path.join(os.tmpdir(), 'motobond-dist-'));
  fs.writeFileSync(
    path.join(distDir, 'index.html'),
    '<!doctype html><html><body>Motobond SPA</body></html>',
  );
});

afterAll(() => {
  if (distDir) fs.rmSync(distDir, { recursive: true, force: true });
});

describe('production static serving', () => {
  it('serves the SPA shell for an admin deep link', async () => {
    const app = createApp({ serveClient: true, distDir });
    const res = await request(app).get('/admin/dashboard');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
    expect(res.text).toContain('Motobond SPA');
  });

  it('keeps unknown API routes as a JSON 404 instead of the SPA shell', async () => {
    const app = createApp({ serveClient: true, distDir });
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
