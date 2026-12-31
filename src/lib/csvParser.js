import Papa from 'papaparse';

export const REQUIRED_HEADERS = Object.freeze([
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
]);

const PREFERRED_STATUS_ORDER = [
  'Active',
  'Amalgamated',
  'Under Liquidation',
  'Strike Off',
];

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F-\u009F\u200B-\u200D\uFEFF]/g;
const HTML_PREFIX_RE = /^\s*(?:<!doctype\s+html|<html\b|<head\b|<body\b)/i;

/**
 * Strip invisible/control characters and collapse repeated whitespace.
 */
export function normalizeWhitespace(value) {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARS_RE, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Normalize a company name or query for search matching only.
 * Original CSV display strings are never mutated.
 */
export function normalizeSearchText(value) {
  const cleaned = normalizeWhitespace(value).toLowerCase();
  if (!cleaned) return '';

  return cleaned
    .replace(/[()[\]{},.;:'"`/\\|!?&+*^$#~=<>_-]+/g, ' ')
    .replace(/\bpvt\b/g, 'private')
    .replace(/\bltd\b/g, 'limited')
    .replace(/\bco\b/g, 'company')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strip common trailing corporate suffixes so core brand/sector tokens
 * rank cleanly during fuzzy matching without losing exact suffix matches.
 */
export function stripLegalSuffix(normalizedText) {
  if (!normalizedText) return '';
  const stripped = normalizedText
    .replace(/\b(?:india\s+)?private\s+limited$/g, '')
    .replace(/\b(?:india\s+)?limited$/g, '')
    .replace(/\bindia$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return stripped || normalizedText;
}

/**
 * Normalize CIN / company_number strings by uppercasing and stripping separators.
 */
export function normalizeCin(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARS_RE, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

/**
 * Detect whether a fetch response body looks like an HTML document
 * (common when Vite/SPA hosting serves index.html with HTTP 200 on missing files).
 */
export function looksLikeHtml(text) {
  if (typeof text !== 'string') return false;
  return HTML_PREFIX_RE.test(text.slice(0, 256));
}

function sortStatuses(statuses) {
  return [...statuses].sort((a, b) => {
    const idxA = PREFERRED_STATUS_ORDER.indexOf(a);
    const idxB = PREFERRED_STATUS_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });
}

/**
 * Parse and validate the raw companies.csv text using PapaParse.
 * Preserves the original field values from the CSV while verifying
 * headers, non-empty content, unique company_number keys, and row shape.
 */
export function parseCompaniesCsv(csvText) {
  if (typeof csvText !== 'string' || csvText.trim() === '') {
    throw new Error('The company dataset file (companies.csv) is empty.');
  }

  if (looksLikeHtml(csvText)) {
    throw new Error(
      'Expected CSV data from /companies.csv, but received an HTML page instead.'
    );
  }

  const parsed = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
  });

  const fields = Array.isArray(parsed.meta?.fields) ? parsed.meta.fields : [];
  const missingHeaders = REQUIRED_HEADERS.filter((h) => !fields.includes(h));

  if (missingHeaders.length > 0) {
    throw new Error(
      `The CSV file is missing required column${missingHeaders.length > 1 ? 's' : ''}: ${missingHeaders.join(', ')}.`
    );
  }

  const warnings = [];
  const rowsWithStructuralErrors = new Set();

  if (Array.isArray(parsed.errors) && parsed.errors.length > 0) {
    for (const err of parsed.errors) {
      if (err.code === 'TooFewFields' || err.code === 'TooManyFields') {
        if (typeof err.row === 'number') {
          rowsWithStructuralErrors.add(err.row);
        }
      } else if (err.type === 'Quotes') {
        throw new Error(
          `CSV formatting error near row ${typeof err.row === 'number' ? err.row + 2 : 'unknown'}: ${err.message}`
        );
      }
    }
  }

  const records = [];
  const seenCins = new Set();
  const stateSet = new Set();
  const statusSet = new Set();
  let skippedRows = 0;

  for (let i = 0; i < parsed.data.length; i += 1) {
    const row = parsed.data[i];

    if (rowsWithStructuralErrors.has(i) || !row || typeof row !== 'object') {
      skippedRows += 1;
      continue;
    }

    const companyNumber = String(row.company_number ?? '').trim();
    const name = String(row.name ?? '').trim();
    const oldName = String(row.old_name ?? '').trim();
    const state = String(row.state ?? '').trim();
    const incorporated = String(row.incorporated ?? '').trim();
    const status = String(row.status ?? '').trim();
    const paidUpCapitalInr = String(row.paid_up_capital_inr ?? '').trim();

    if (!companyNumber || !name) {
      skippedRows += 1;
      continue;
    }

    const dedupeKey = normalizeCin(companyNumber);
    if (seenCins.has(dedupeKey)) {
      skippedRows += 1;
      continue;
    }
    seenCins.add(dedupeKey);

    if (state) stateSet.add(state);
    if (status) statusSet.add(status);

    records.push({
      company_number: companyNumber,
      name,
      old_name: oldName,
      state,
      incorporated,
      status,
      paid_up_capital_inr: paidUpCapitalInr,
    });
  }

  if (records.length === 0) {
    throw new Error(
      'No valid company records were found in companies.csv. Please check the file contents.'
    );
  }

  if (skippedRows > 0) {
    warnings.push(
      `${skippedRows} malformed or duplicate row${skippedRows === 1 ? ' was' : 's were'} skipped during import.`
    );
  }

  return {
    records,
    states: [...stateSet].sort((a, b) => a.localeCompare(b)),
    statuses: sortStatuses(statusSet),
    warnings,
    totalRowsParsed: parsed.data.length,
    skippedRows,
  };
}
