# AI usage log: design

### 2026-12-03 · E4a · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Build pre-kit design assets: config/company.js with sample-marked contact data, public/robots.txt, public/favicon.svg, scripts/generate-sitemap.mjs, pages/landing/content.js. No invented real-looking facts.
- Result: Created those files; sitemap script prints written paths; sample blocks flagged sample: true.
- Human check: Manager read `client/src/config/company.js` and the sitemap generator; sample data is marked as sample and postbuild wrote `sitemap.xml`/`robots.txt` during verify.

### 2026-12-03 · E1 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Apply contracts 5.7 design tokens in tailwind.config.js/styles and restyle the UI kit without changing any frozen prop; add StatusBadge mapping and RollProgress thresholds.
- Result: Tokens + restyled components (Button..Spinner, then Modal/Drawer/ConfirmDialog/StatCard); props intact; component tests added.
- Human check: Manager checked the frozen UI-kit props in diff and reran client tests/build; StatusBadge/RollProgress mappings remain contract-compliant.

### 2026-12-03 · E2 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Build PortalLayout (employee/admin) and PublicLayout per contracts 5.5, with portal switcher, website link, footer, mobile menu, skip link, aria-current.
- Result: Both layouts implemented and responsive at 375/768/1440.
- Human check: Manager browser-checked all 9 routes at 375/768/1440 px; no page-level horizontal overflow and no console errors (only React Router v7 future warnings).

### 2026-12-03 · E3 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Build sectioned LandingPage with hero, about, categories, industries, capabilities, contact + enquiry form posting to /enquiries; path-based scroll and per-path SEO.
- Result: LandingPage and content wired; enquiry form with RHF+zod, 422 mapping, pending/429 handling; success only after 201.
- Human check: Manager navigated `/` in browser: hero, section headings and enquiry form render; seeded DB has 3 enquiries and brand-check is clean.

### 2026-12-03 · E4b · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Add seo/Seo.jsx, index.html defaults + font preload, seo/analytics.js (GA4/GSC gated), public/og-image.svg, NotFoundPage noindex.
- Result: SEO artefacts present; analytics inert without ids; 404 noindex.
- Human check: Manager confirmed Seo tests pass and landing/demo titles render from the merged code; no GA/GSC ids are configured in this environment.

### 2026-12-03 · E5 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Performance pass — limit font weights, font-display swap, fixed-dimension visuals, keep route splitting.
- Result: Fonts trimmed, no layout shift, main client chunk ~316 kB (~100 kB gzip), DashboardCharts lazy.
- Human check: Manager reviewed the latest build output: DashboardCharts remains a separate lazy chunk and no layout overflow was observed in the responsive browser pass.

### 2026-12-03 · E6 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): Testing Library tests for enquiry form, Seo, StatusBadge, RollProgress; verify green.
- Result: Tests added; npm run verify passes.
- Human check: Manager reran the merged suite: 18 client tests and 60 server tests green, including the design component tests.

### 2026-12-03 · CR-admin-1 · Kilo (kilo/kilo-auto/free)
- Prompt (shortened): In PortalLayout import LowStockBadge and render after the "Low stock" label, gated on portal === 'admin' && item.to === '/admin/low-stock'; keep layout/accessibility; change no frozen prop.
- Result: LowStockBadge rendered in admin nav low-stock item; verify + brand-check green.
- Human check: Manager reviewed the merged PortalLayout change; the badge is gated on admin + `/admin/low-stock`, frozen UI-kit props are unchanged, and full verify/brand-check are green.