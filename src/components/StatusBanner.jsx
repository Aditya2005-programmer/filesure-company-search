export function LoadingState() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading company dataset"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="mb-5 flex items-center gap-3">
        <div
          aria-hidden="true"
          className="h-5 w-5 rounded-full border-2 border-slate-200 border-t-blue-600 motion-safe:animate-spin"
        />
        <p className="text-sm font-medium text-slate-700">
          Loading and indexing company records from companies.csv…
        </p>
      </div>

      <div className="space-y-3" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((row) => (
          <div
            key={row}
            className="grid grid-cols-12 items-center gap-4 border-t border-slate-100 pt-3"
          >
            <div className="col-span-5 space-y-2">
              <div className="h-4 w-4/5 rounded bg-slate-200 motion-safe:animate-pulse" />
              <div className="h-3 w-2/5 rounded bg-slate-100 motion-safe:animate-pulse" />
            </div>
            <div className="col-span-3 h-4 rounded bg-slate-100 motion-safe:animate-pulse" />
            <div className="col-span-2 h-5 w-20 rounded-full bg-slate-100 motion-safe:animate-pulse" />
            <div className="col-span-2 h-4 rounded bg-slate-100 motion-safe:animate-pulse" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <section
      role="alert"
      className="rounded-xl border border-rose-200 bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <div
          aria-hidden="true"
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-700"
        >
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          Could not load company dataset
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {message ||
            'An unexpected error occurred while reading /companies.csv.'}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          Retry loading dataset
        </button>
      </div>
    </section>
  );
}

export function ResultsSummary({
  totalResults,
  pageStart,
  pageEnd,
  query,
  stateFilter,
  statusFilter,
  hasApproximateMatches,
  warnings,
}) {
  const activeFilterParts = [];
  if (stateFilter) activeFilterParts.push(stateFilter);
  if (statusFilter) activeFilterParts.push(statusFilter);

  return (
    <div className="space-y-3">
      {warnings && warnings.length > 0 && (
        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
        >
          {warnings.join(' ')}
        </div>
      )}

      <div
        className={
          totalResults === 0 && !hasApproximateMatches
            ? 'sr-only'
            : 'flex flex-wrap items-center justify-between gap-2 px-1'
        }
      >
        <p
          aria-live="polite"
          aria-atomic="true"
          className="text-sm text-slate-700"
        >
          {totalResults === 0 ? (
            <span>No matching companies found.</span>
          ) : (
            <>
              Showing{' '}
              <span className="font-semibold tabular-nums text-slate-900">
                {pageStart}–{pageEnd}
              </span>{' '}
              of{' '}
              <span className="font-semibold tabular-nums text-slate-900">
                {totalResults.toLocaleString('en-IN')}
              </span>{' '}
              {totalResults === 1 ? 'company' : 'companies'}
              {query && (
                <>
                  {' '}
                  for{' '}
                  <span className="font-medium text-slate-900">
                    “{query.length > 48 ? `${query.slice(0, 48)}…` : query}”
                  </span>
                </>
              )}
              {activeFilterParts.length > 0 && (
                <span className="text-slate-500">
                  {' '}
                  · {activeFilterParts.join(' · ')}
                </span>
              )}
            </>
          )}
        </p>

        {hasApproximateMatches && totalResults > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800">
            Includes approximate matches
          </span>
        )}
      </div>
    </div>
  );
}
