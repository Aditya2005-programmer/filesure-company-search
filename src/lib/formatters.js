const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Safely parse paid_up_capital_inr into a non-negative finite number.
 * Returns null if the value is empty, non-numeric, or negative.
 */
export function parseCapitalInr(value) {
  if (value === null || value === undefined) return null;
  const cleaned = String(value).replace(/,/g, '').trim();
  if (cleaned === '') return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

/**
 * Format an INR amount using Indian digit grouping (e.g. ₹1,42,00,000).
 */
export function formatCurrencyINR(value) {
  const num = parseCapitalInr(value);
  if (num === null) return '—';
  return inrFormatter.format(num);
}

/**
 * Format an INR amount into a concise lakh/crore hint for quick scanning
 * (e.g. ₹1.42 Cr, ₹15 L). Returns null if invalid or under ₹1 lakh.
 */
export function formatCompactINR(value) {
  const num = parseCapitalInr(value);
  if (num === null) return null;

  if (num >= 10_000_000) {
    const crores = num / 10_000_000;
    const formatted = Number(crores.toFixed(2)).toString();
    return `₹${formatted} Cr`;
  }

  if (num >= 100_000) {
    const lakhs = num / 100_000;
    const formatted = Number(lakhs.toFixed(2)).toString();
    return `₹${formatted} L`;
  }

  return null;
}

/**
 * Format an ISO YYYY-MM-DD incorporation date in UTC to avoid timezone shifts.
 */
export function formatIncorporationDate(value) {
  if (typeof value !== 'string') return '—';
  const trimmed = value.trim();
  if (trimmed === '') return '—';

  const match = ISO_DATE_RE.exec(trimmed);
  if (!match) return trimmed;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return trimmed;
  }

  return dateFormatter.format(utcDate);
}

/**
 * Extract the numeric year from an ISO YYYY-MM-DD string, or null if invalid.
 */
export function getIncorporationYear(value) {
  if (typeof value !== 'string') return null;
  const match = ISO_DATE_RE.exec(value.trim());
  return match ? match[1] : null;
}
