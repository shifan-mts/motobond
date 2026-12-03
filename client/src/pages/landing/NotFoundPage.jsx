import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Seo } from '../../seo/Seo.jsx';

export default function NotFoundPage() {
  return (
    <>
      <Seo
        title="Page not found"
        description="The page you were looking for could not be found."
        path="/404"
        noIndex
      />
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-6 font-mono text-sm text-accent-600">404</p>
        <h1 className="mt-2 text-2xl font-semibold text-brand-900 sm:text-3xl">This page took a wrong turn.</h1>
        <p className="mt-3 max-w-md text-sm text-ink-muted">
          The page you were looking for does not exist or has moved. Head back to the company website or open a portal.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-input bg-brand-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to website
          </Link>
          <Link
            to="/employee/inventory"
            className="rounded-input border border-surface-border px-4 py-2.5 text-sm font-medium text-brand-800 transition hover:bg-brand-50"
          >
            Employee portal
          </Link>
        </div>
      </div>
    </>
  );
}
