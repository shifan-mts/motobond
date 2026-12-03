# Agent E: Design System, UI Kit, Layouts, Landing Page, SEO

**Id:** `design` · **Branch/worktree:** `agent/design` (`../mb-design`) · **Tool:** your strongest available model (design quality is the visible part of the product)

## Mission

Make Motobond Industries look like a premium, modern B2B company (clean like Adyen, PayPal and Adobe, never a generic template). You own four things:

1. The **design tokens** and the restyling of the **UI kit** that every other agent uses.
2. The two **layouts** (`PublicLayout`, `PortalLayout`).
3. The public **company website** (landing page, not-found page).
4. **SEO and performance** of the website (meta tags, Open Graph, sitemap, robots, analytics hooks).

The other four agents consume your components all day. **Props are frozen** (contracts section 5.5): you may improve looks, never rename or remove a prop.

## You own

- `client/src/pages/landing/**`, `client/src/components/**`, `client/src/styles/**`
- `client/src/config/company.js`, `client/src/seo/**`
- `client/index.html`, `client/public/**`, `client/tailwind.config.js`, `client/scripts/**`
- `STATUS/design.md`, `docs/ai-usage/design.md`

Never edit other folders. Need a change in `lib/*`, `config/nav.js`, `routes.jsx` or the barrels? Write a change request in STATUS.

## Read first

`AGENTS.md` → `docs/02_CONTRACTS.md` (sections 5.4 to 5.9, 7) → `docs/01_FULL_REPORT.md` sections 7, 10, 11.

## Timing: you start while Sprint 0 is still running

Agent B builds the client skeleton and plain UI-kit stubs first. Until the manager tells you it is merged, do only **E4a** (files that do not depend on the kit). After the merge, rebase and continue with E1.

## Hard rules for this agent

- **No invented facts.** Contact details, addresses, certifications, customer names and statistics are **sample values** kept in `config/company.js`, each marked `sample: true` and listed in STATUS so the manager can confirm them. Never write real-looking ISO or IATF certificate numbers, logos of real automotive brands, or fake customer testimonials. Describe industries served generically (Tier 1 and Tier 2 automotive suppliers, branding and stickering, wire harness, interior trim, and similar).
- **Company name:** "Motobond Industries" everywhere. `npm run brand-check` before every commit.
- **No stock photos and no remote images.** Build visuals with inline SVG, CSS gradients and patterns (tape rolls, adhesive cross-sections, grid textures). Everything is local, small and has fixed dimensions (no layout shift).
- **Colour is never the only signal; focus rings are visible; contrast meets WCAG AA.**
- Orange (`accent`) is used for primary calls to action and a few highlights only. Navy carries the brand. Do not turn the site into an orange wall.

## Tasks (one commit each)

### E4a. Pre-work that needs no kit (start immediately)
- `config/company.js`: legal name, tagline, description, sample address, phone, email (reserved `.example` domain), opening hours, social links (empty), `siteUrl` from `VITE_SITE_URL`. Each sample block has `sample: true`.
- `client/public/robots.txt` (allow all, disallow `/admin` and `/employee`, link to the sitemap) and `client/public/favicon.svg`.
- `client/scripts/generate-sitemap.mjs`: writes `dist/sitemap.xml` after the build from `VITE_SITE_URL` and the public paths `/`, `/products`, `/industries`, `/capabilities`, `/contact` (never the portals). Runs through a `postbuild` hook that the manager wires; document the exact line in STATUS.
- Copy for every landing section written as plain data in `pages/landing/content.js` (so markup stays small).
**Accept:** files exist, the sitemap script runs with `node` and prints the paths it wrote, no real-looking fake data.

### E1. Tokens and UI-kit restyle (highest priority, everyone waits for this)
- `tailwind.config.js` and `styles/`: the tokens in contracts 5.7 exactly (navy `#0B1F3A`, accent `#F97316`, surfaces, semantic colours, Inter and JetBrains Mono, 8 px grid, radii, subtle shadows). Add `tabular-nums` utilities for numbers.
- Restyle in this order, committing in two steps so others get the important parts early:
  1. **Step 1:** `Button`, `Input`, `Select`, `Textarea`, `FormField`, `Card`, `Badge`, `StatusBadge`, `Table` family, `RollProgress`, `Pagination`, `SearchInput`, `PageHeader`, `EmptyState`, `ErrorState`, `Skeleton`/`TableSkeleton`, `Spinner`.
  2. **Step 2:** `Modal`, `Drawer`, `ConfirmDialog` (Headless UI 2, focus trap, Esc to close, return focus), `StatCard`.
- `StatusBadge` mapping (icon or text plus colour): `AVAILABLE`/`OK`/`ACTIVE` success, `LOW` warning, `CRITICAL`/`DAMAGED`/`DAMAGE` danger, `DEPLETED`/`INACTIVE` neutral, `RECEIPT` info, `CUT` brand, `ADJUSTMENT` warning.
- `RollProgress`: green above 50 %, amber 20 to 50 %, red below 20 %, with an accessible text value (`role="progressbar"`, `aria-valuenow`).
- Tables: sticky header option, zebra off, numeric columns right-aligned with tabular figures, row hover, always inside `overflow-x-auto`.
**Accept:** all props from contracts 5.5 still work (a test renders every component with every documented prop value); `npm run build -w client` passes; a `/` dev page is not needed, but add component tests for `StatusBadge` mapping and `RollProgress` thresholds.

### E2. Layouts
- `PortalLayout` (`portal` = `employee` or `admin`): left sidebar on desktop, top bar plus slide-over menu on mobile; nav from `config/nav.js`; header with the Motobond Industries mark, a clear **portal switcher** (Employee ⇄ Admin) and a link back to the website; the admin nav renders `LowStockBadge` where `nav.js` says so. A subtle badge distinguishes the portals (for example "Employee Portal" / "Admin Portal"). `<Outlet/>` in a `max-w-7xl` content area.
- `PublicLayout`: sticky translucent nav with links to `/products`, `/industries`, `/capabilities`, `/contact`, two portal buttons (Employee Portal, Admin Portal), mobile menu, and a full footer (company, quick links, portals, contact from `company.js`, copyright "Motobond Industries").
- Skip-to-content link, `aria-current` on the active item.
**Accept:** the two portals look clearly different in navigation and header; works at 375, 768 and 1440 px; keyboard navigable.

### E3. Landing page (`LandingPage`, one page, sectioned)
Sections in order, each with a stable `id` matching its path (`products`, `industries`, `capabilities`, `contact`):
1. **Hero:** headline about automotive adhesive tape solutions, one-line value proposition, primary CTA "Request a quote" (scrolls to contact), secondary CTA "Explore tape categories"; an inline-SVG illustration of tape rolls. Small trust row with generic facts only (for example "8 tape families", "Tier 1 and Tier 2 supply"), never invented numbers.
2. **About and overview.**
3. **Products and tape categories:** the 8 categories from `config/categories.js`, each with an icon, two-line description and typical use.
4. **Industries served:** Tier 1 and Tier 2 automotive suppliers, branding and stickering, wire harness, NVH and acoustic, surface protection, thermal management.
5. **Capabilities:** roll-level traceability, precision cut-to-length, multi-vendor sourcing, quality handling, responsive supply. Phrase them as what the company does, no certification claims.
6. **Contact and enquiry:** contact details from `company.js` and an enquiry form (react-hook-form + zod: name, email, phone optional, company optional, product interest select from categories, message). Submit calls `POST /enquiries`; show a real success state only after a 201; map 422 details to fields; disable while pending; handle 429 with a friendly message. No `<form>` shortcuts that fake success.
7. Footer from `PublicLayout`.
- `LandingPage` reads the path (`useLocation`) and scrolls smoothly to the matching section on load and navigation; every path sets its own `<title>`, description, canonical and OG tags through `seo/Seo.jsx`.
- The page may use the portals' entry buttons in the hero and nav so evaluators reach them in one click.
**Accept:** all PRD landing items present (introduction, products and categories, industries, capabilities, contact and enquiry, navigation and footer); the enquiry persists (visible via `GET /enquiries`); Lighthouse mobile is at least 90 for Performance, Accessibility, Best Practices and SEO on the built site (record the numbers in STATUS).

### E4b. SEO and analytics
- `seo/Seo.jsx` (react-helmet-async): title template, description, canonical from `siteUrl`, Open Graph and Twitter tags, `robots` (`noindex` on the 404 and on the portals), JSON-LD `Organization` and `WebSite`.
- `client/index.html`: sensible default title, description, OG and theme-color so crawlers that do not run JavaScript still see tags; preload the Inter font file used above the fold; `lang="en"`.
- `seo/analytics.js`: loads GA4 only when `VITE_GA_ID` is set (after first paint, async), sets the Search Console verification meta only when `VITE_GSC_TOKEN` is set. No tracking without an id.
- `public/og-image.svg` (1200×630, brand artwork). Note in STATUS that the manager should export a PNG copy as `og-image.png` for scrapers that reject SVG.
- `NotFoundPage`: helpful 404 with links, `noindex`.
**Accept:** the built `dist` contains `sitemap.xml` and `robots.txt`; page source shows title, description, canonical and OG tags; GA does not load without an id.

### E5. Performance pass
Fonts limited to the weights actually used (`@fontsource-variable/inter`, one or two JetBrains Mono weights), `font-display: swap`, images and SVGs with width and height, no layout shift on hero or cards, no unused CSS or JS added, route-level code splitting stays intact. Report the main bundle size from `npm run build -w client` in STATUS.

### E6. Tests and polish
Testing Library tests: enquiry form (validation messages, success only after 201, server error mapping with a mocked `lib/api.js`), `Seo` sets title and canonical, `PortalLayout` renders the correct nav per portal. Final review of spacing, headings order (single `h1`), alt text and focus states at 375, 768 and 1440 px.
**Accept:** tests pass in `npm run verify`.

## Kickoff prompts

```text
You are Agent E (id: design) for the Motobond IMS project. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_E_design-landing-uikit.md, then STATUS/design.md. Until the manager says the client skeleton is merged, do only task E4a (config/company.js, public/robots.txt, public/favicon.svg, client/scripts/generate-sitemap.mjs, pages/landing/content.js). You may only edit the paths listed under "You own". Never invent real-looking facts, certifications or customers; mark sample values. Run npm run brand-check, commit, update STATUS/design.md and docs/ai-usage/design.md, then stop.
```

```text
You are Agent E (id: design) for the Motobond IMS project. Read AGENTS.md, docs/02_CONTRACTS.md and agents/AGENT_E_design-landing-uikit.md, then STATUS/design.md. You may only edit the paths listed under "You own". UI-kit props are frozen (contracts 5.5): restyle, never rename or remove a prop. Continue with the first unfinished task (E1 before E2 before E3). After each task run npm run verify and npm run brand-check, commit, update STATUS/design.md and docs/ai-usage/design.md. Stop when done, at a usage limit, or when blocked twice on the same problem.
```

## Done when

E4a, E1 to E6 are accepted; the UI kit is restyled with props intact; the landing page meets the PRD list and Lighthouse targets; SEO artefacts are in the build; `npm run verify` is green.
