import { cn } from '../../lib/cn.js';

export function Table({ className, caption, children }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full border-collapse text-left text-sm', className)}>
        {caption && <caption className="sr-only">{caption}</caption>}
        {children}
      </table>
    </div>
  );
}

export function THead({ children }) {
  return <thead className="bg-surface-sunken/70 text-xs uppercase tracking-wide text-ink-muted">{children}</thead>;
}

export function TBody({ children }) {
  return <tbody className="divide-y divide-surface-border">{children}</tbody>;
}

export function TR({ className, children, ...props }) {
  return (
    <tr className={cn('transition hover:bg-brand-50/40', className)} {...props}>
      {children}
    </tr>
  );
}

export function TH({ numeric = false, mono = false, className, children, ...props }) {
  return (
    <th
      scope="col"
      className={cn(
        'whitespace-nowrap px-4 py-3 font-semibold',
        numeric && 'text-right',
        mono && 'font-mono tabular-nums',
        className,
      )}
      {...props}
    >
      {children}
    </th>
  );
}

export function TD({ numeric = false, mono = false, className, children, ...props }) {
  return (
    <td
      className={cn(
        'px-4 py-3 align-middle text-ink',
        numeric && 'text-right tabular-nums',
        mono && 'font-mono tabular-nums',
        className,
      )}
      {...props}
    >
      {children}
    </td>
  );
}
