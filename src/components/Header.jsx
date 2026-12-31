export default function Header({ totalRecords, isReady }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          {/* Original geometric brand mark — not FileSure's official logo */}
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs"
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
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <circle cx="11" cy="14" r="2.5" />
              <line x1="13" y1="16" x2="15" y2="18" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold tracking-tight text-slate-900">
                FileSure
              </span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="text-sm font-medium text-slate-600 sm:text-base">
                Company Search
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Corporate registry lookup &amp; name disambiguation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-blue-600"
            />
            {isReady
              ? `Demo dataset · ${totalRecords.toLocaleString('en-IN')} fictional records`
              : 'Demo dataset · Local CSV'}
          </span>
        </div>
      </div>
    </header>
  );
}
