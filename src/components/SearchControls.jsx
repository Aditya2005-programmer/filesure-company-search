import { useId } from 'react';
import {
  LONG_QUERY_NOTICE_THRESHOLD,
  MAX_QUERY_LENGTH,
} from '../lib/searchEngine.js';

export default function SearchControls({
  query,
  onQueryChange,
  stateFilter,
  onStateChange,
  statusFilter,
  onStatusChange,
  states,
  statuses,
  disabled,
  hasActiveCriteria,
  onClearAll,
}) {
  const searchInputId = useId();
  const searchHintId = useId();
  const stateSelectId = useId();
  const statusSelectId = useId();

  const isLongQuery = query.length > LONG_QUERY_NOTICE_THRESHOLD;
  const isAtMaxLength = query.length >= MAX_QUERY_LENGTH;

  return (
    <section
      aria-label="Search and filter companies"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
    >
      <search role="search" aria-label="Company search">
        <div className="flex flex-col gap-4">
          {/* Primary search field */}
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <label
                htmlFor={searchInputId}
                className="text-sm font-semibold text-slate-900"
              >
                Search by company name, previous name, or CIN
              </label>
              {query.length > 0 && (
                <span className="tabular-nums text-xs text-slate-500">
                  {query.length}/{MAX_QUERY_LENGTH}
                </span>
              )}
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>

              <input
                id={searchInputId}
                type="search"
                value={query}
                onChange={(event) =>
                  onQueryChange(event.target.value.slice(0, MAX_QUERY_LENGTH))
                }
                disabled={disabled}
                maxLength={MAX_QUERY_LENGTH}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
                aria-describedby={searchHintId}
                placeholder="e.g. Manthan Logistics, Everline Foods Pvt Ltd, or U16488TG1997PTC100685"
                className="block w-full rounded-lg border border-slate-300 bg-white py-3 pr-11 pl-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 sm:text-base"
              />

              {query.length > 0 && !disabled && (
                <button
                  type="button"
                  onClick={() => onQueryChange('')}
                  aria-label="Clear search query"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 transition-colors hover:text-slate-700"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-slate-100">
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
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </span>
                </button>
              )}
            </div>

            <div
              id={searchHintId}
              className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <p className="text-slate-500">
                Supports spelling variations,{' '}
                <span className="font-medium text-slate-600">Pvt Ltd</span> /{' '}
                <span className="font-medium text-slate-600">
                  Private Limited
                </span>
                , former names, and partial or full CINs.
              </p>

              {isLongQuery && (
                <p
                  role="status"
                  className="font-medium text-blue-700"
                >
                  {isAtMaxLength
                    ? `Maximum length (${MAX_QUERY_LENGTH} chars) reached — matching safely.`
                    : 'Long query detected — matching with token-safe fuzzy search.'}
                </p>
              )}
            </div>
          </div>

          {/* Filter controls */}
          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
            <div>
              <label
                htmlFor={stateSelectId}
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                State
              </label>
              <div className="relative">
                <select
                  id={stateSelectId}
                  value={stateFilter}
                  onChange={(event) => onStateChange(event.target.value)}
                  disabled={disabled}
                  className="w-full appearance-none rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-3 text-sm text-slate-900 transition-colors hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                >
                  <option value="">All states</option>
                  {states.map((stateName) => (
                    <option key={stateName} value={stateName}>
                      {stateName}
                    </option>
                  ))}
                </select>
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>

            <div>
              <label
                htmlFor={statusSelectId}
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Company status
              </label>
              <div className="relative">
                <select
                  id={statusSelectId}
                  value={statusFilter}
                  onChange={(event) => onStatusChange(event.target.value)}
                  disabled={disabled}
                  className="w-full appearance-none rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-3 text-sm text-slate-900 transition-colors hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                >
                  <option value="">All statuses</option>
                  {statuses.map((statusName) => (
                    <option key={statusName} value={statusName}>
                      {statusName}
                    </option>
                  ))}
                </select>
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <button
                type="button"
                onClick={onClearAll}
                disabled={disabled || !hasActiveCriteria}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 lg:w-auto"
              >
                Reset filters
              </button>
            </div>
          </div>
        </div>
      </search>
    </section>
  );
}
