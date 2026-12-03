import { writeFileSync } from 'node:fs';
import path from 'node:path';

const SITE_URL = (process.env.VITE_SITE_URL || 'https://motobond.example').replace(/\/$/, '');
const PUBLIC_ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/products', priority: '0.9', changefreq: 'weekly' },
  { path: '/industries', priority: '0.8', changefreq: 'monthly' },
  { path: '/capabilities', priority: '0.8', changefreq: 'monthly' },
  { path: '/contact', priority: '0.7', changefreq: 'monthly' },
];

const today = new Date().toISOString().slice(0, 10);
const urls = PUBLIC_ROUTES.map(
  (route) => `  <url>
    <loc>${SITE_URL}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`,
).join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /employee
Disallow: /api

Sitemap: ${SITE_URL}/sitemap.xml
`;

const distDir = path.resolve(process.cwd(), 'dist');
writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);
writeFileSync(path.join(distDir, 'robots.txt'), robots);
console.log(`Wrote sitemap.xml and robots.txt for ${SITE_URL}`);
