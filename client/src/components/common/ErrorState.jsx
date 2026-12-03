import { RefreshCw, ServerCrash } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

export function ErrorState({ error, onRetry }) {
  const message =
    error && error.message
      ? error.message
      : 'Something went wrong while loading this view. Please try again.';
  const code = error && error.code ? error.code : null;

  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-red-100 bg-red-50/40 px-6 py-10 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-danger">
        <ServerCrash className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="text-sm font-semibold text-brand-900">Could not load this page</h3>
      <p className="mt-1 max-w-md text-sm text-ink-muted">{message}</p>
      {code && <p className="mt-1 font-mono text-[11px] uppercase tracking-wide text-danger/80">{code}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry} leftIcon={<RefreshCw className="h-4 w-4" />}>
          Try again
        </Button>
      )}
    </div>
  );
}
