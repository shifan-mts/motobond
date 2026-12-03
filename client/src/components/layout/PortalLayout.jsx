import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Dialog, DialogPanel } from '@headlessui/react';
import {
  ArrowUpRight,
  Boxes,
  History,
  LayoutDashboard,
  Menu,
  Package,
  PackagePlus,
  Repeat2,
  Scissors,
  TriangleAlert,
  Truck,
  X,
} from 'lucide-react';
import { PORTALS } from '../../config/nav.js';
import { cn } from '../../lib/cn.js';
import { LowStockBadge } from '../../features/admin/LowStockBadge.jsx';
import { LogoLink } from '../common/Logo.jsx';

const ICONS = { Boxes, PackagePlus, Scissors, History, LayoutDashboard, TriangleAlert, Package, Truck };

function NavItems({ portal, onNavigate }) {
  const config = PORTALS[portal];
  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label={`${config.label} navigation`}>
      {config.groups.map((group) => (
        <div key={group.label}>
          <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">{group.label}</p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = ICONS[item.icon] || Boxes;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition',
                        isActive
                          ? 'bg-brand-900 text-white shadow-sm'
                          : 'text-brand-700 hover:bg-brand-50 hover:text-brand-900',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={cn('h-4 w-4 shrink-0', isActive ? 'text-accent-400' : 'text-ink-muted group-hover:text-brand-700')}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                        {portal === 'admin' && item.to === '/admin/low-stock' && (
                          <LowStockBadge className="ml-auto" />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarContent({ portal, onNavigate }) {
  const other = portal === 'admin' ? 'employee' : 'admin';
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-surface-border px-4">
        <LogoLink />
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      <NavItems portal={portal} onNavigate={onNavigate} />
      <div className="border-t border-surface-border p-3">
        <Link
          to={PORTALS[other].home}
          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink-muted transition hover:bg-brand-50 hover:text-brand-900"
        >
          <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
          Switch to {PORTALS[other].label}
        </Link>
        <Link
          to="/"
          className="mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink-muted transition hover:bg-brand-50 hover:text-brand-900"
        >
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          Company website
        </Link>
        <p className="px-2.5 pt-2 text-[10px] leading-relaxed text-ink-soft">No login required · Internal use</p>
      </div>
    </div>
  );
}

export function PortalLayout({ portal = 'employee' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const config = PORTALS[portal];
  const active = config.groups.flatMap((g) => g.items).find((item) => pathname.startsWith(item.to));

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="hidden w-64 shrink-0 border-r border-surface-border lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent portal={portal} />
        </div>
      </aside>

      <Dialog open={mobileOpen} onClose={() => setMobileOpen(false)} className="relative z-50 lg:hidden">
        <div className="fixed inset-0 bg-brand-950/50 backdrop-blur-[2px]" aria-hidden="true" />
        <DialogPanel className="fixed inset-y-0 left-0 z-10 w-72 max-w-[85vw] shadow-pop">
          <SidebarContent portal={portal} onNavigate={() => setMobileOpen(false)} />
        </DialogPanel>
      </Dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-surface-border bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-surface-border p-2 text-brand-800 transition hover:bg-brand-50 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">{config.label}</p>
              <p className="truncate text-sm font-semibold text-brand-900">{active ? active.label : config.label}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-muted transition hover:bg-brand-50 hover:text-brand-900 sm:inline-flex"
            >
              Website
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to={PORTALS[portal === 'admin' ? 'employee' : 'admin'].home}
              className="rounded-lg border border-surface-border px-2.5 py-1.5 text-xs font-medium text-brand-800 transition hover:bg-brand-50"
            >
              {portal === 'admin' ? 'Employee view' : 'Admin view'}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
