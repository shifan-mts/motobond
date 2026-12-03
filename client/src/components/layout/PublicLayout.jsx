import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Dialog, DialogPanel } from '@headlessui/react';
import { ArrowRight, Mail, Menu, Phone, X } from 'lucide-react';
import { company } from '../../config/company.js';
import { Logo, LogoLink } from '../common/Logo.jsx';

const NAV = [
  { label: 'Products', to: '/products' },
  { label: 'Industries', to: '/industries' },
  { label: 'Capabilities', to: '/capabilities' },
  { label: 'Contact', to: '/contact' },
];

function PublicNav({ onNavigate }) {
  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive ? 'text-brand-900' : 'text-ink-muted hover:text-brand-900'
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function PublicLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="sticky top-0 z-40 border-b border-surface-border/80 bg-white/85 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <LogoLink />
          <PublicNav />
          <div className="hidden items-center gap-2 md:flex">
            <Link
              to="/employee/inventory"
              className="rounded-input border border-surface-border px-3.5 py-2 text-sm font-medium text-brand-800 transition hover:border-brand-300 hover:bg-brand-50"
            >
              Employee portal
            </Link>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 rounded-input bg-brand-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-800"
            >
              Admin portal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg border border-surface-border p-2 text-brand-900 md:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <Dialog open={open} onClose={() => setOpen(false)} className="relative z-50 md:hidden">
        <div className="fixed inset-0 bg-brand-950/40 backdrop-blur-[2px]" aria-hidden="true" />
        <DialogPanel className="fixed inset-y-0 right-0 z-10 flex w-80 max-w-[85vw] flex-col bg-white p-5 shadow-pop">
          <div className="flex items-center justify-between">
            <Logo />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-brand-900 hover:bg-brand-50"
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-2 pt-6">
            <Link
              to="/employee/inventory"
              onClick={() => setOpen(false)}
              className="rounded-input border border-surface-border px-4 py-2.5 text-center text-sm font-medium text-brand-800"
            >
              Employee portal
            </Link>
            <Link
              to="/admin/dashboard"
              onClick={() => setOpen(false)}
              className="rounded-input bg-brand-900 px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Admin portal
            </Link>
          </div>
        </DialogPanel>
      </Dialog>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-brand-900/10 bg-brand-950 text-brand-100">
        <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <LogoLink variant="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-200">{company.shortDescription}</p>
            <p className="mt-4 max-w-sm text-xs text-brand-300/80">{company.sampleNotice}</p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">Company</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-brand-100/90 transition hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">Portals</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/employee/inventory" className="text-brand-100/90 transition hover:text-white">
                  Employee portal
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="text-brand-100/90 transition hover:text-white">
                  Admin portal
                </Link>
              </li>
            </ul>
            <div className="mt-5 space-y-2 text-sm text-brand-200">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent-400" aria-hidden="true" />
                {company.contact.email}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent-400" aria-hidden="true" />
                {company.contact.phone}
              </p>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-page flex flex-col items-start justify-between gap-2 py-5 text-xs text-brand-300 sm:flex-row">
            <p>© {new Date().getFullYear()} Motobond Industries. All rights reserved.</p>
            <p className="font-mono uppercase tracking-wide">Roll-level inventory · Precise cutting</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
