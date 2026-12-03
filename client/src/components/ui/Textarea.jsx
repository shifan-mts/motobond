import { forwardRef } from 'react';
import { cn } from '../../lib/cn.js';

export const Textarea = forwardRef(function Textarea({ invalid = false, className, rows = 4, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn('input-base resize-y', invalid && 'input-invalid', className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
});
