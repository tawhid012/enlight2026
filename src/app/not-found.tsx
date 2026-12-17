import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface-ivory flex flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-heading font-semibold uppercase tracking-[0.14em] text-oxford">
        404 • Page Not Found
      </p>
      <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-navy mt-2">
        This page could not be found.
      </h1>
      <p className="text-sm text-ink-secondary mt-3 max-w-md">
        The requested resource may have moved or is unavailable. Return to the Enlight Coaching Centre homepage to continue.
      </p>
      <Link
        href="/"
        className="mt-7 px-6 py-2.5 rounded bg-navy hover:bg-oxford text-white text-sm font-heading font-medium transition-colors"
      >
        Return Home
      </Link>
    </div>
  );
}
