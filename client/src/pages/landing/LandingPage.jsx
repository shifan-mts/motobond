import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  CheckCircle2,
  Gauge,
  Layers,
  Ruler,
  Scissors,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { Seo } from '../../seo/Seo.jsx';
import { company } from '../../config/company.js';
import { CATEGORIES, CATEGORY_META, categoryChip } from '../../config/categories.js';
import { Button } from '../../components/ui/Button.jsx';
import { RollProgress } from '../../components/common/RollProgress.jsx';
import { EnquiryForm } from './EnquiryForm.jsx';

const SECTION_FOR_PATH = {
  '/products': 'products',
  '/industries': 'industries',
  '/capabilities': 'capabilities',
  '/contact': 'contact',
};

const SEO_FOR_PATH = {
  '/': {
    title: 'Automotive Adhesive Tapes',
    description:
      'Motobond Industries manufactures premium automotive adhesive tapes with roll-level inventory, precise cutting and complete movement history.',
  },
  '/products': {
    title: 'Tape Products',
    description:
      'Explore eight categories of automotive adhesive tape: VHB acrylic foam, double-sided foam, masking, wire harness, surface protection, NVH, thermal and branding tapes.',
  },
  '/industries': {
    title: 'Industries We Serve',
    description:
      'Adhesive tape systems for passenger vehicles, commercial vehicles, EV assembly and automotive component manufacturing.',
  },
  '/capabilities': {
    title: 'Capabilities',
    description:
      'Roll-level inventory, precision cutting, full traceability and low-stock control built for automotive production lines.',
  },
  '/contact': {
    title: 'Contact',
    description: 'Talk to Motobond Industries about automotive adhesive tape specifications and supply.',
  },
};

const CATEGORY_BLURB = {
  'Double-Sided Foam': 'High-tack foam cores for trim, badges and interior panels.',
  'VHB Acrylic Foam': 'Structural acrylic bonding for emblems, spoilers and sensor mounts.',
  'Masking & Paint': 'Clean paint lines with conformable crepe and fine-line tapes.',
  'Wire Harness': 'Friction and cloth tapes that protect routed looms.',
  'Surface Protection': 'Temporary films that guard painted and polished surfaces.',
  'NVH & Acoustic': 'Damping and anti-squeak layers for quieter cabins.',
  'Thermal & Foil': 'Heat-reflective and barrier tapes for engine and battery zones.',
  'Branding & Graphics': 'Printable tapes for durable exterior and interior graphics.',
};

const ICONS = {
  'Double-Sided Foam': Layers,
  'VHB Acrylic Foam': BadgeCheck,
  'Masking & Paint': Sparkles,
  'Wire Harness': Gauge,
  'Surface Protection': ShieldCheck,
  'NVH & Acoustic': Boxes,
  'Thermal & Foil': Truck,
  'Branding & Graphics': Ruler,
};

function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-600">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-brand-900 sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">{description}</p>}
    </div>
  );
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-mesh text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-grid-soft bg-[size:48px_48px] opacity-[0.18]"
        aria-hidden="true"
      />
      <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-brand-100">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" aria-hidden="true" />
            Automotive adhesive systems · Made in India
          </span>
          <h1 className="mt-5 max-w-2xl text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Tape that holds the line.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-200 sm:text-lg">
            Motobond Industries supplies premium automotive adhesive tapes with roll-level inventory, precise
            cutting and a permanent movement record — so every metre is accounted for.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" className="shadow-lift" onClick={() => scrollToSection('products')}>
              Explore products
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white/25 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
              onClick={() => scrollToSection('contact')}
            >
              Talk to sales
            </Button>
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-2 gap-4 sm:grid-cols-4">
            {company.stats.map((stat) => (
              <div key={stat.label} className="border-l border-white/15 pl-3">
                <dt className="text-[11px] uppercase tracking-wide text-brand-300">{stat.label}</dt>
                <dd className="mt-1 text-lg font-semibold text-white">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-6 rounded-[28px] bg-gradient-to-tr from-accent-500/20 via-white/5 to-transparent blur-2xl" aria-hidden="true" />
          <div className="relative rounded-[20px] border border-white/15 bg-white/[0.07] p-2 shadow-lift backdrop-blur">
            <div className="rounded-[14px] bg-white p-5 text-ink">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">Roll inventory</p>
                  <p className="mt-1 text-sm font-semibold text-brand-900">VHB Acrylic Foam · 12 mm</p>
                </div>
                <span className="chip bg-emerald-50 text-emerald-700 ring-emerald-200">Available</span>
              </div>
              <div className="mt-5 rounded-xl border border-surface-border bg-surface-sunken/60 p-4">
                <div className="flex items-baseline justify-between">
                  <p className="font-mono text-xs text-ink-muted">RL-2026-000842</p>
                  <p className="text-xs text-ink-muted">Received 01 Dec</p>
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-semibold tabular-nums text-brand-900">65 m</p>
                    <p className="text-xs text-ink-muted">remaining of 100 m</p>
                  </div>
                  <span className="rounded-lg bg-brand-900 px-2.5 py-1 text-xs font-medium text-white">FIFO</span>
                </div>
                <div className="mt-4">
                  <RollProgress remainingM={65} receivedM={100} />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-surface-border p-3">
                  <p className="text-[11px] uppercase tracking-wide text-ink-soft">Cost / metre</p>
                  <p className="mt-1 text-sm font-semibold text-brand-900">₹38.50</p>
                </div>
                <div className="rounded-xl border border-surface-border p-3">
                  <p className="text-[11px] uppercase tracking-wide text-ink-soft">Last cut</p>
                  <p className="mt-1 text-sm font-semibold text-brand-900">35 m</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Every movement recorded in the ledger
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-[11px] text-brand-300">Illustrative product preview</p>
        </div>
      </div>
    </section>
  );
}

function ProductsSection() {
  return (
    <section id="products" className="scroll-mt-24 py-16 sm:py-20">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Product range"
            title="Eight tape families. One accountable supply chain."
            description="From structural VHB bonding to masking, harness and thermal barriers, every category is tracked by the roll."
          />
          <Button
            variant="secondary"
            size="sm"
            className="self-start sm:self-auto"
            onClick={() => scrollToSection('contact')}
          >
            Request a specification
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const Icon = ICONS[category] || Layers;
            return (
              <article
                key={category}
                className="group rounded-card border border-surface-border bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${categoryChip(category)}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] text-ink-soft">{CATEGORY_META[category].code}</span>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-brand-900">{category}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{CATEGORY_BLURB[category]}</p>
                <p className="mt-4 text-[11px] font-medium uppercase tracking-wide text-ink-soft">
                  Widths 6–48 mm · Rolls 20–50 m
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function IndustriesSection() {
  return (
    <section id="industries" className="scroll-mt-24 border-y border-surface-border bg-white py-16 sm:py-20">
      <div className="container-page">
        <SectionHeading
          eyebrow="Industries"
          title="Built for the realities of automotive assembly."
          description="Tape is a component, not a consumable. We supply systems that survive heat, vibration, paint lines and time."
          align="center"
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {company.industries.map((industry, index) => (
            <article key={industry.name} className="rounded-card border border-surface-border bg-surface/70 p-5">
              <p className="font-mono text-xs text-accent-600">0{index + 1}</p>
              <h3 className="mt-2 text-sm font-semibold text-brand-900">{industry.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{industry.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CapabilitiesSection() {
  return (
    <section id="capabilities" className="scroll-mt-24 py-16 sm:py-20">
      <div className="container-page grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <SectionHeading
            eyebrow="Capabilities"
            title="Inventory discipline, down to the last metre."
            description="Our operations model treats every roll as a serialised unit. Cutting reduces that roll — never a pooled estimate."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {company.capabilities.map((capability) => (
              <div key={capability.title} className="rounded-card border border-surface-border bg-white p-4 shadow-card">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                <h3 className="mt-2 text-sm font-semibold text-brand-900">{capability.title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{capability.detail}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 rounded-[24px] bg-gradient-to-br from-brand-100 via-white to-accent-50" aria-hidden="true" />
          <div className="relative rounded-[18px] border border-surface-border bg-white p-6 shadow-lift">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-brand-900">Movement ledger</h3>
              <span className="chip bg-brand-50 text-brand-700 ring-brand-200">Append-only</span>
            </div>
            <ol className="mt-5 space-y-4">
              {[
                { type: 'RECEIPT', code: 'TXN-2026-001198', text: '100 m received · INV-1042', tone: 'emerald' },
                { type: 'CUT', code: 'TXN-2026-001203', text: '35 m cut · Order #402', tone: 'blue' },
                { type: 'CUT', code: 'TXN-2026-001215', text: '12.5 m cut · Order #418', tone: 'blue' },
                { type: 'ADJUSTMENT', code: 'TXN-2026-001230', text: 'Recount · 65 m confirmed', tone: 'amber' },
              ].map((row) => (
                <li key={row.code} className="flex gap-3">
                  <span
                    className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                      row.tone === 'emerald' ? 'bg-emerald-500' : row.tone === 'blue' ? 'bg-blue-500' : 'bg-amber-500'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-ink-soft">{row.code}</p>
                    <p className="text-sm text-brand-900">{row.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 rounded-xl bg-brand-950 p-4 text-white">
              <div className="flex items-center gap-2 text-xs text-brand-200">
                <Scissors className="h-4 w-4 text-accent-400" aria-hidden="true" />
                Over-cuts are rejected, never clamped.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  return (
    <section className="border-y border-surface-border bg-brand-950 py-16 text-white sm:py-20">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-400">How it works</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            From goods-in to the cutting table.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-brand-200 sm:text-base">
            A simple operating loop that keeps stock accurate without spreadsheets or guesswork.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {company.process.map((step) => (
            <div key={step.step} className="rounded-card border border-white/10 bg-white/5 p-5">
              <p className="font-mono text-xs text-accent-400">{step.step}</p>
              <h3 className="mt-2 text-sm font-semibold text-white">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-brand-200">{step.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-24 py-16 sm:py-20">
      <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeading
            eyebrow="Contact"
            title="Specify your next tape program."
            description="Share your application, width and volume. Our team will respond with a specification and availability."
          />
          <div className="mt-8 space-y-4">
            <div className="rounded-card border border-surface-border bg-white p-4 shadow-card">
              <p className="text-xs uppercase tracking-wide text-ink-soft">Email</p>
              <p className="mt-1 text-sm font-medium text-brand-900">{company.contact.email}</p>
              <p className="text-xs text-ink-muted">Sales: {company.contact.sales}</p>
            </div>
            <div className="rounded-card border border-surface-border bg-white p-4 shadow-card">
              <p className="text-xs uppercase tracking-wide text-ink-soft">Phone</p>
              <p className="mt-1 text-sm font-medium text-brand-900">{company.contact.phone}</p>
              <p className="text-xs text-ink-muted">{company.contact.hours}</p>
            </div>
            <div className="rounded-card border border-surface-border bg-white p-4 shadow-card">
              <p className="text-xs uppercase tracking-wide text-ink-soft">Works</p>
              <p className="mt-1 text-sm font-medium text-brand-900">{company.contact.address}</p>
            </div>
            <p className="text-xs text-ink-muted">{company.sampleNotice}</p>
          </div>
        </div>
        <div className="rounded-card border border-surface-border bg-white p-6 shadow-card sm:p-8">
          <h3 className="text-base font-semibold text-brand-900">Send an enquiry</h3>
          <p className="mt-1 text-sm text-ink-muted">We reply to every specification request.</p>
          <div className="mt-6">
            <EnquiryForm />
          </div>
        </div>
      </div>
    </section>
  );
}

function CtaBand() {
  const navigate = useNavigate();
  return (
    <section className="pb-16 sm:pb-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[20px] bg-brand-900 px-6 py-10 text-white shadow-lift sm:px-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent-500/20 blur-2xl" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">Run the floor, not a spreadsheet.</h2>
              <p className="mt-2 max-w-xl text-sm text-brand-200">
                Open the employee portal to receive stock, cut tape and review history in seconds.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="lg" onClick={() => navigate('/employee/inventory')}>
                Employee portal
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white/25 bg-transparent text-white hover:border-white/40 hover:bg-white/10"
                onClick={() => navigate('/admin/dashboard')}
              >
                Admin portal
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const { pathname } = useLocation();
  const seo = SEO_FOR_PATH[pathname] || SEO_FOR_PATH['/'];

  useEffect(() => {
    const sectionId = SECTION_FOR_PATH[pathname];
    if (!sectionId) return undefined;
    const timer = setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <>
      <Seo title={seo.title} description={seo.description} path={pathname} />
      <Hero />
      <div className="border-b border-surface-border bg-white">
        <div className="container-page flex flex-wrap items-center justify-center gap-x-10 gap-y-3 py-4 text-xs font-medium uppercase tracking-[0.14em] text-ink-soft">
          <span>VHB structural bonding</span>
          <span className="hidden h-1 w-1 rounded-full bg-ink-soft/40 sm:block" aria-hidden="true" />
          <span>Paint-safe masking</span>
          <span className="hidden h-1 w-1 rounded-full bg-ink-soft/40 sm:block" aria-hidden="true" />
          <span>NVH damping</span>
          <span className="hidden h-1 w-1 rounded-full bg-ink-soft/40 sm:block" aria-hidden="true" />
          <span>Thermal barriers</span>
        </div>
      </div>
      <ProductsSection />
      <IndustriesSection />
      <CapabilitiesSection />
      <ProcessSection />
      <ContactSection />
      <CtaBand />
    </>
  );
}
