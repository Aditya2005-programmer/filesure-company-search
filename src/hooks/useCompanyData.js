import { useCallback, useEffect, useState } from 'react';
import { parseCompaniesCsv } from '../lib/csvParser.js';

const INITIAL_STATE = {
  status: 'loading',
  companies: [],
  states: [],
  statuses: [],
  warnings: [],
  error: null,
};

/**
 * Fetch and parse /companies.csv (respecting Vite BASE_URL) with AbortController
 * cleanup, response/content-type checks, and retry support.
 */
export function useCompanyData() {
  const [dataState, setDataState] = useState(INITIAL_STATE);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setDataState(INITIAL_STATE);
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const csvUrl = `${import.meta.env.BASE_URL}companies.csv`;

    async function load() {
      try {
        const response = await fetch(csvUrl, {
          signal: controller.signal,
          cache: 'no-cache',
        });

        if (!response.ok) {
          throw new Error(
            `Unable to load companies.csv (HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}).`
          );
        }

        const contentType = response.headers.get('content-type') || '';
        if (contentType.toLowerCase().includes('text/html')) {
          throw new Error(
            'Expected CSV data from /companies.csv, but the server returned an HTML document.'
          );
        }

        const csvText = await response.text();
        if (controller.signal.aborted) return;

        const parsed = parseCompaniesCsv(csvText);

        setDataState({
          status: 'ready',
          companies: parsed.records,
          states: parsed.states,
          statuses: parsed.statuses,
          warnings: parsed.warnings,
          error: null,
        });
      } catch (err) {
        if (err?.name === 'AbortError' || controller.signal.aborted) {
          return;
        }

        const message =
          err instanceof Error && err.message
            ? err.message
            : 'An unexpected error occurred while loading the company dataset.';

        setDataState({
          status: 'error',
          companies: [],
          states: [],
          statuses: [],
          warnings: [],
          error: message,
        });
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [attempt]);

  return {
    ...dataState,
    retry,
  };
}
