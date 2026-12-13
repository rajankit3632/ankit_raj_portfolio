import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center bg-background px-5 text-center text-ink">
      <div
        aria-hidden="true"
        className="portfolio-bg-image pointer-events-none fixed inset-0 -z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-background/40"
      />
      <p className="font-mono text-sm font-semibold text-primary tabular-nums">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#526077]">
        The page you requested does not exist or may have been moved. Return to the main portfolio
        to explore projects, experience, and contact details.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover shadow-[0_6px_18px_rgb(108,99,255,0.22)] transition-all duration-150 hover:-translate-y-[1px]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Portfolio</span>
      </Link>
    </div>
  );
}
