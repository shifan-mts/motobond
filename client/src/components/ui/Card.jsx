import { cn } from '../../lib/cn.js';

const PADDING = { none: '', md: 'p-5', lg: 'p-6 sm:p-8' };

export function Card({ padding = 'md', className, children, ...props }) {
  return (
    <div className={cn('card-surface', PADDING[padding], className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children }) {
  return <div className={cn('mb-4 flex flex-wrap items-start justify-between gap-3', className)}>{children}</div>;
}

export function CardTitle({ as: Tag = 'h3', className, children }) {
  return <Tag className={cn('text-base font-semibold text-brand-900', className)}>{children}</Tag>;
}
