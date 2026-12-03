# STATUS design
Updated: 2026-12-03 07:20 UTC
## Done
- E4a: config/company.js (sample-marked), public/robots.txt, public/favicon.svg, scripts/generate-sitemap.mjs (postbuild), pages/landing/content.js
- E1: tailwind tokens (navy/accent/surfaces/semantics, Inter + JetBrains Mono, tabular-nums) and UI-kit restyle (props frozen) — Button, Input, Select, Textarea, FormField, Card, Badge, StatusBadge, Table family, RollProgress, Pagination, SearchInput, PageHeader, EmptyState, ErrorState, Skeleton/TableSkeleton, Spinner, Modal, Drawer, ConfirmDialog, StatCard
- E2: PortalLayout (sidebar desktop / slide-over mobile, portal switcher, website link, active aria-current, skip link) and PublicLayout (sticky nav, portal buttons, full footer)
- E3: LandingPage sectioned (hero, about, products/categories, industries, capabilities, contact + enquiry form -> POST /enquiries), path-based scroll + per-path SEO
- E4b: seo/Seo.jsx (title/description/canonical/OG/Twitter/robots/JSON-LD), index.html defaults + font preload, seo/analytics.js (GA4 only with VITE_GA_ID, GSC token only with VITE_GSC_TOKEN), public/og-image.svg, NotFoundPage (noindex)
- E5: performance pass — font weights limited, font-display swap, fixed-dimension SVGs, route-level code splitting intact (main client chunk ~316 kB / ~100 kB gzip; DashboardCharts lazy ~400 kB)
- E6: Testing Library tests (enquiry form validation/success/error mapping, Seo title+canonical, StatusBadge mapping, RollProgress thresholds) — verify green
- CR-admin-1: PortalLayout imports LowStockBadge and renders it after the "Low stock" label, gated on portal === 'admin' && item.to === '/admin/low-stock'; layout/accessibility unchanged; no frozen prop changed
## In progress
- none
## Next
- none (awaiting manager merge / further change requests)
## Blockers / change requests
- none
## Dependencies added
- none