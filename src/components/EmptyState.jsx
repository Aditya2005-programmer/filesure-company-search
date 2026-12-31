const SAMPLE_QUERIES = [
  {
    label: 'Duplicate names',
    query: 'Manthan Logistics Private Limited',
    hint: 'Compare multiple companies with the same name',
  },
  {
    label: 'Previous name',
    query: 'Everline Foods Pvt Ltd',
    hint: 'Find renamed companies by former name',
  },
  {
    label: 'CIN lookup',
    query: 'U16488TG1997PTC100685',
    hint: 'Exact registration number match',
  },
  {
    label: 'Typo tolerance',
    query: 'Sahydriya',
    hint: 'Approximate match for spelling errors',
  },
];

export function InitialEmptyState({
  totalCompanies,
  totalStates,
  oldNameCount,
  onSelectExample,
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white px-5 py-10 shadow-xs sm:px-8 sm:py-12">
      <div className="mx-auto max-w-2xl text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700"
        >
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 21h18" />
            <path d="M5 21V7l8-4v18" />
            <path d="M19 21V11l-6-4" />
            <path d="M9 9v.01" />
            <path d="M9 12v.01" />
            <path d="M9 15v.01" />
            <path d="M9 18v.01" />
          </svg>
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Search Indian company records
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Enter a registered name, former name, or CIN above — or choose a state
          or company status filter to browse matching records.
        </p>

        <dl className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-center">
          <div>
            <dt className="text-xs font-medium text-slate-500">Companies</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums text-slate-900">
              {totalCompanies.toLocaleString('en-IN')}
            </dd>
          </div>
          <div className="border-x border-slate-200">
            <dt className="text-xs font-medium text-slate-500">States</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums text-slate-900">
              {totalStates}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Renamed</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums text-slate-900">
              {oldNameCount}
            </dd>
          </div>
        </dl>

        <div className="mt-8 text-left">
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
            Try an example query
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SAMPLE_QUERIES.map((item) => (
              <button
                key={item.query}
                type="button"
                onClick={() => onSelectExample(item.query)}
                className="group rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/50"
              >
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                  {item.label}
                </span>
                <span className="mt-0.5 block truncate text-sm font-medium text-slate-900 group-hover:text-blue-900">
                  {item.query}
                </span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  {item.hint}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function NoResultsState({
  query,
  stateFilter,
  statusFilter,
  onClearFiltersOnly,
  onResetAll,
}) {
  const hasFilters = Boolean(stateFilter || statusFilter);
  const displayQuery =
    query.length > 64 ? `${query.slice(0, 64)}…` : query;

  return (
    <section className="rounded-xl border border-slate-200 bg-white px-5 py-12 shadow-xs sm:px-8">
      <div className="mx-auto max-w-md text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500"
        >
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="8" y1="11" x2="14" y2="11" />
          </svg>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          No matching companies found
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {query ? (
            <>
              We could not find any company matching{' '}
              <span className="font-medium break-words text-slate-900">
                “{displayQuery}”
              </span>
              {hasFilters && (
                <>
                  {' '}
                  within{' '}
                  <span className="font-medium text-slate-900">
                    {[stateFilter, statusFilter].filter(Boolean).join(' · ')}
                  </span>
                </>
              )}
              .
            </>
          ) : (
            <>
              No companies match the selected filter combination (
              <span className="font-medium text-slate-900">
                {[stateFilter, statusFilter].filter(Boolean).join(' · ')}
              </span>
              ).
            </>
          )}
        </p>

        <p className="mt-2 text-xs text-slate-500">
          Try a shorter keyword, check the CIN characters, or clear active
          state/status filters.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {hasFilters && query && (
            <button
              type="button"
              onClick={onClearFiltersOnly}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Clear filters only
            </button>
          )}
          <button
            type="button"
            onClick={onResetAll}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Reset search &amp; filters
          </button>
        </div>
      </div>
    </section>
  );
}
