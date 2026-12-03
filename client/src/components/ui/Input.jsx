import { forwardRef } from 'react';
import { cn } from '../../lib/cn.js';

export const Input = forwardRef(function Input({ invalid = false, suffix, className, ...props }, ref) {
  return (
    <div className="relative">
      <input
        ref={ref}
        className={cn('input-base', suffix && 'pr-10', invalid && 'input-invalid', className)}
        aria-invalid={invalid || undefined}
        {...props}
      />
      {suffix && (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-ink-muted">
          {suffix}
        </span>
      )}
    </div>
  );
});
