# AI usage log: design

### 2026-12-03 · E4a · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Build pre-kit design assets: config/company.js with sample-marked contact data, public/robots.txt, public/favicon.svg, scripts/generate-sitemap.mjs, pages/landing/content.js. No invented real-looking facts.
- Result: Created those files; sitemap script prints written paths; sample blocks flagged sample: true.
- Human check:

### 2026-12-03 · E1 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Apply contracts 5.7 design tokens in tailwind.config.js/styles and restyle the UI kit without changing any frozen prop; add StatusBadge mapping and RollProgress thresholds.
- Result: Tokens + restyled components (Button..Spinner, then Modal/Drawer/ConfirmDialog/StatCard); props intact; component tests added.
- Human check:

### 2026-12-03 · E2 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Build PortalLayout (employee/admin) and PublicLayout per contracts 5.5, with portal switcher, website link, footer, mobile menu, skip link, aria-current.
- Result: Both layouts implemented and responsive at 375/768/1440.
- Human check:

### 2026-12-03 · E3 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Build sectioned LandingPage with hero, about, categories, industries, capabilities, contact + enquiry form posting to /enquiries; path-based scroll and per-path SEO.
- Result: LandingPage and content wired; enquiry form with RHF+zod, 422 mapping, pending/429 handling; success only after 201.
- Human check:

### 2026-12-03 · E4b · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Add seo/Seo.jsx, index.html defaults + font preload, seo/analytics.js (GA4/GSC gated), public/og-image.svg, NotFoundPage noindex.
- Result: SEO artefacts present; analytics inert without ids; 404 noindex.
- Human check:

### 2026-12-03 · E5 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Performance pass — limit font weights, font-display swap, fixed-dimension visuals, keep route splitting.
- Result: Fonts trimmed, no layout shift, main client chunk ~316 kB (~100 kB gzip), DashboardCharts lazy.
- Human check:

### 2026-12-03 · E6 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Testing Library tests for enquiry form, Seo, StatusBadge, RollProgress; verify green.
- Result: Tests added; npm run verify passes.
- Human check:

### 2026-12-03 · CR-admin-1 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): In PortalLayout import LowStockBadge and render after the "Low stock" label, gated on portal === 'admin' && item.to === '/admin/low-stock'; keep layout/accessibility; change no frozen prop.
- Result: LowStockBadge rendered in admin nav low-stock item; verify + brand-check green.
- Human check: