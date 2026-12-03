import { Link } from 'react-router-dom';

export function Logo({ variant = 'dark', className = '' }) {
  const dark = variant === 'dark';
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-brand-900 shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path d="M4 17V7h3l2.5 4L12 7h3v10h-3v-5l-2.5 3.6L7 12v5H4Z" fill="#fff" />
          <circle cx="18" cy="8.5" r="2.5" fill="#F97316" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className={`block text-sm font-semibold ${dark ? 'text-brand-900' : 'text-white'}`}>
          Motobond
        </span>
        <span className={`block text-[10px] font-medium uppercase tracking-[0.18em] ${dark ? 'text-ink-muted' : 'text-brand-200'}`}>
          Industries
        </span>
      </span>
    </span>
  );
}

export function LogoLink({ variant = 'dark', to = '/', className }) {
  return (
    <Link to={to} className={`inline-flex items-center ${className || ''}`} aria-label="Motobond Industries home">
      <Logo variant={variant} />
    </Link>
  );
}
