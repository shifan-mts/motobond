import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn.js';

const VARIANTS = {
  primary:
    'bg-accent-500 text-white shadow-sm hover:bg-accent-600 active:bg-accent-700 disabled:bg-accent-300',
  secondary:
    'bg-brand-900 text-white shadow-sm hover:bg-brand-800 active:bg-brand-950 disabled:bg-brand-400',
  outline:
    'border border-surface-border bg-white text-brand-900 shadow-sm hover:border-brand-300 hover:bg-brand-50 disabled:text-ink-soft',
  ghost: 'text-brand-800 hover:bg-brand-50 active:bg-brand-100 disabled:text-ink-soft',
  danger: 'bg-danger text-white shadow-sm hover:bg-red-700 active:bg-red-800 disabled:bg-red-300',
};

const SIZES = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-10 gap-2 rounded-input px-4 text-sm',
  lg: 'h-12 gap-2 rounded-input px-5 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex select-none items-center justify-center font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0" aria-hidden="true">{leftIcon}</span>
      )}
      {children}
    </button>
  );
}
