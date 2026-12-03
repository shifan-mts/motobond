import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn.js';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
};

export function Modal({ open, onClose, title, description, size = 'md', footer, children }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-brand-950/50 backdrop-blur-[2px] transition data-[closed]:opacity-0"
      />
      <div className="fixed inset-0 z-10 overflow-y-auto p-4 sm:p-6">
        <div className="flex min-h-full items-center justify-center">
          <DialogPanel
            transition
            className={cn(
              'w-full rounded-card bg-white shadow-pop transition data-[closed]:translate-y-2 data-[closed]:opacity-0',
              SIZES[size] || SIZES.md,
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-surface-border px-5 py-4 sm:px-6">
              <div>
                <DialogTitle className="text-base font-semibold text-brand-900">{title}</DialogTitle>
                {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-ink-muted transition hover:bg-slate-100 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-5 py-5 sm:px-6">{children}</div>
            {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-surface-border px-5 py-4 sm:px-6">{footer}</div>}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
