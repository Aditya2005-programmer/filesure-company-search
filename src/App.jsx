import { useDeferredValue, useMemo, useRef, useState } from 'react';
import CompanyResults from './components/CompanyResults.jsx';
import {
  InitialEmptyState,
  NoResultsState,
} from './components/EmptyState.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Pagination from './components/Pagination.jsx';
import SearchControls from './components/SearchControls.jsx';
import {
  ErrorState,
  LoadingState,
  ResultsSummary,
} from './components/StatusBanner.jsx';
import { useCompanyData } from './hooks/useCompanyData.js';
import { buildSearchIndex, searchCompanies } from './lib/searchEngine.js';

const PAGE_SIZE = 20;

export default function App() {
  const { status, companies, states, statuses, warnings, error, retry } =
    useCompanyData();

  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const resultsTopRef = useRef(null);
  const deferredQuery = useDeferredValue(query);

  const searchIndex = useMemo(() => {
    if (status !== 'ready') return null;
    return buildSearchIndex(companies);
  }, [status, companies]);

  const oldNameCount = useMemo(
    () => companies.filter((c) => Boolean(c.old_name)).length,
    [companies]
  );

  const { results, hasApproximateMatches } = useMemo(() => {
    if (!searchIndex) {
      return { results: [], hasApproximateMatches: false };
    }
    return searchCompanies(searchIndex, deferredQuery, {
      state: stateFilter,
      status: statusFilter,
    });
  }, [searchIndex, deferredQuery, stateFilter, statusFilter]);

  const trimmedDeferredQuery = deferredQuery.trim();
  const hasActiveCriteria = Boolean(
    query.trim() || stateFilter || statusFilter
  );
  const hasDeferredCriteria = Boolean(
    trimmedDeferredQuery || stateFilter || statusFilter
  );

  const totalResults = results.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = results.slice(pageStartIndex, pageStartIndex + PAGE_SIZE);
  const pageStart = totalResults === 0 ? 0 : pageStartIndex + 1;
  const pageEnd = Math.min(pageStartIndex + PAGE_SIZE, totalResults);

  function handleQueryChange(nextQuery) {
    setQuery(nextQuery);
    setCurrentPage(1);
  }

  function handleStateChange(nextState) {
    setStateFilter(nextState);
    setCurrentPage(1);
  }

  function handleStatusChange(nextStatus) {
    setStatusFilter(nextStatus);
    setCurrentPage(1);
  }

  function handleClearFiltersOnly() {
    setStateFilter('');
    setStatusFilter('');
    setCurrentPage(1);
  }

  function handleResetAll() {
    setQuery('');
    setStateFilter('');
    setStatusFilter('');
    setCurrentPage(1);
  }

  function handleSelectExample(exampleQuery) {
    setQuery(exampleQuery);
    setStateFilter('');
    setStatusFilter('');
    setCurrentPage(1);
  }

  function handlePageChange(nextPage) {
    setCurrentPage(nextPage);
    if (resultsTopRef.current) {
      resultsTopRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header totalRecords={companies.length} isReady={status === 'ready'} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-6 max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Company Registry Search
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            Look up Indian companies by registered name, previous name, or CIN —
            with side-by-side details to distinguish similarly named entities.
          </p>
        </div>

        <div className="space-y-6">
          <SearchControls
            query={query}
            onQueryChange={handleQueryChange}
            stateFilter={stateFilter}
            onStateChange={handleStateChange}
            statusFilter={statusFilter}
            onStatusChange={handleStatusChange}
            states={states}
            statuses={statuses}
            disabled={status !== 'ready'}
            hasActiveCriteria={hasActiveCriteria}
            onClearAll={handleResetAll}
          />

          <div ref={resultsTopRef} className="scroll-mt-4 space-y-4">
            {status === 'loading' && <LoadingState />}

            {status === 'error' && (
              <ErrorState message={error} onRetry={retry} />
            )}

            {status === 'ready' && !hasDeferredCriteria && (
              <InitialEmptyState
                totalCompanies={companies.length}
                totalStates={states.length}
                oldNameCount={oldNameCount}
                onSelectExample={handleSelectExample}
              />
            )}

            {status === 'ready' && hasDeferredCriteria && (
              <>
                <ResultsSummary
                  totalResults={totalResults}
                  pageStart={pageStart}
                  pageEnd={pageEnd}
                  query={trimmedDeferredQuery}
                  stateFilter={stateFilter}
                  statusFilter={statusFilter}
                  hasApproximateMatches={hasApproximateMatches}
                  warnings={warnings}
                />

                {totalResults === 0 ? (
                  <NoResultsState
                    query={trimmedDeferredQuery}
                    stateFilter={stateFilter}
                    statusFilter={statusFilter}
                    onClearFiltersOnly={handleClearFiltersOnly}
                    onResetAll={handleResetAll}
                  />
                ) : (
                  <>
                    <CompanyResults items={pageItems} />
                    <Pagination
                      currentPage={safePage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
