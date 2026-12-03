import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn.js';

const SIZES = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
};

export function Drawer({ open, onClose, title, description, size = 'md', footer, children }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-brand-950/50 backdrop-blur-[2px] transition data-[closed]:opacity-0"
      />
      <div className="fixed inset-0 z-10 flex justify-end">
        <DialogPanel
          transition
          className={cn(
            'flex h-full w-full flex-col bg-white shadow-pop transition data-[closed]:translate-x-4 data-[closed]:opacity-0',
            SIZES[size] || SIZES.md,
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-surface-border px-5 py-4">
            <div>
              <DialogTitle className="text-base font-semibold text-brand-900">{title}</DialogTitle>
              {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-muted transition hover:bg-slate-100 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
              aria-label="Close drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-surface-border px-5 py-4">{footer}</div>}
        </DialogPanel>
      </div>
    </Dialog>
  );
}
