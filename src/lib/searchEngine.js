import Fuse from 'fuse.js';
import {
  normalizeCin,
  normalizeSearchText,
  normalizeWhitespace,
} from './csvParser.js';

export const MAX_QUERY_LENGTH = 240;
export const LONG_QUERY_NOTICE_THRESHOLD = 120;
const FUSE_MAX_PATTERN_LENGTH = 32;
const MAX_FUZZY_TOKENS = 6;

const LEGAL_STOPWORDS = new Set([
  'private',
  'limited',
  'pvt',
  'ltd',
  'india',
  'company',
  'co',
]);

// Dedicated single-field Fuse indices avoid weighted score dilution from
// unmatched keys (e.g. missing old_name or unrelated CIN).
const NAME_FUSE_OPTIONS = {
  includeScore: true,
  ignoreLocation: true,
  ignoreFieldNorm: true,
  minMatchCharLength: 2,
  threshold: 0.32,
  shouldSort: true,
  keys: ['normName'],
};

const OLD_NAME_FUSE_OPTIONS = {
  includeScore: true,
  ignoreLocation: true,
  ignoreFieldNorm: true,
  minMatchCharLength: 2,
  threshold: 0.32,
  shouldSort: true,
  keys: ['normOldName'],
};

const CIN_FUSE_OPTIONS = {
  includeScore: true,
  ignoreLocation: true,
  ignoreFieldNorm: true,
  minMatchCharLength: 4,
  threshold: 0.16,
  shouldSort: true,
  keys: ['normCin'],
};

/**
 * Wrap raw CSV records with search-only normalized fields and initialize
 * dedicated Fuse.js indices once. The original record (`entry.company`) is
 * preserved unchanged for display.
 */
export function buildSearchIndex(records) {
  const entries = records.map((company) => ({
    company,
    normName: normalizeSearchText(company.name),
    normOldName: normalizeSearchText(company.old_name),
    normCin: normalizeCin(company.company_number),
  }));

  const oldNameEntries = entries.filter((entry) => entry.normOldName !== '');

  return {
    entries,
    nameFuse: new Fuse(entries, NAME_FUSE_OPTIONS),
    oldNameFuse: new Fuse(oldNameEntries, OLD_NAME_FUSE_OPTIONS),
    cinFuse: new Fuse(entries, CIN_FUSE_OPTIONS),
  };
}

function isCinLike(normCinQuery) {
  return normCinQuery.length >= 4 && /\d/.test(normCinQuery);
}

function getDistinctiveTokens(normQuery) {
  const allTokens = normQuery.split(' ').filter((token) => token.length >= 2);
  const meaningful = allTokens.filter((token) => !LEGAL_STOPWORDS.has(token));
  const pool = meaningful.length > 0 ? meaningful : allTokens;
  return [...new Set(pool)].slice(0, MAX_FUZZY_TOKENS);
}

function compareMatches(a, b) {
  if (a.tier !== b.tier) return a.tier - b.tier;
  if (a.score !== b.score) return a.score - b.score;
  const nameCmp = a.company.name.localeCompare(b.company.name);
  if (nameCmp !== 0) return nameCmp;
  return a.company.company_number.localeCompare(b.company.company_number);
}

function upsertResult(resultMap, entry, tier, score, matchReason, isApproximate) {
  const id = entry.company.company_number;
  const existing = resultMap.get(id);

  if (
    !existing ||
    tier < existing.tier ||
    (tier === existing.tier && score < existing.score)
  ) {
    resultMap.set(id, {
      company: entry.company,
      tier,
      score,
      matchReason,
      isApproximate,
    });
  }
}

function matchesFilters(company, stateFilter, statusFilter) {
  if (stateFilter && company.state !== stateFilter) return false;
  if (statusFilter && company.status !== statusFilter) return false;
  return true;
}

function runSinglePatternFuzzy(index, pattern, normCinPattern, resultMap) {
  if (isCinLike(normCinPattern)) {
    const cinHits = index.cinFuse.search(normCinPattern);
    for (const hit of cinHits) {
      const score = hit.score ?? 0.2;
      if (score > 0.22) continue;
      upsertResult(resultMap, hit.item, 7, score, 'cin', true);
    }
  }

  const nameHits = index.nameFuse.search(pattern);
  for (const hit of nameHits) {
    const score = hit.score ?? 0.3;
    if (score > 0.32) continue;
    upsertResult(resultMap, hit.item, 7, score, 'name', true);
  }

  const oldNameHits = index.oldNameFuse.search(pattern);
  for (const hit of oldNameHits) {
    const score = hit.score ?? 0.3;
    if (score > 0.32) continue;
    // Slight tie-break preference for current name if score is identical
    upsertResult(resultMap, hit.item, 7, score + 0.01, 'old_name', true);
  }
}

function runTokenizedFuzzy(index, normQuery, resultMap) {
  const tokens = getDistinctiveTokens(normQuery);
  if (tokens.length === 0) return;

  const aggregated = new Map();

  const recordTokenHits = (hits, reason, maxScore, seenThisToken) => {
    for (const hit of hits) {
      const score = hit.score ?? 0.3;
      if (score > maxScore) continue;
      const id = hit.item.company.company_number;
      if (seenThisToken.has(id)) continue;
      seenThisToken.add(id);

      const prev = aggregated.get(id);
      if (!prev) {
        aggregated.set(id, {
          entry: hit.item,
          count: 1,
          scoreSum: score,
          reason,
        });
      } else {
        prev.count += 1;
        prev.scoreSum += score;
        if (prev.reason === 'old_name' && reason === 'name') {
          prev.reason = 'name';
        }
      }
    }
  };

  for (const token of tokens) {
    const bounded = token.slice(0, FUSE_MAX_PATTERN_LENGTH);
    if (bounded.length < 2) continue;

    // Count each token at most once per company across name and old_name
    // so companies with an old_name cannot exceed tokens.length hits.
    const seenThisToken = new Set();
    recordTokenHits(index.nameFuse.search(bounded), 'name', 0.34, seenThisToken);
    recordTokenHits(
      index.oldNameFuse.search(bounded),
      'old_name',
      0.34,
      seenThisToken
    );
  }

  let maxCount = 0;
  for (const agg of aggregated.values()) {
    if (agg.count > maxCount) maxCount = agg.count;
  }

  const requiredCount = Math.max(
    tokens.length >= 2 ? Math.ceil(tokens.length * 0.5) : 1,
    maxCount >= 2 ? maxCount : 1
  );

  for (const agg of aggregated.values()) {
    if (agg.count < requiredCount) continue;
    const avgScore = agg.scoreSum / agg.count;
    const coveragePenalty = (1 - agg.count / tokens.length) * 0.5;
    upsertResult(
      resultMap,
      agg.entry,
      7,
      avgScore + coveragePenalty,
      agg.reason,
      true
    );
  }
}

/**
 * Search and filter indexed companies.
 *
 * Returns:
 * - results: sorted array of { company, matchReason, isApproximate }
 * - hasApproximateMatches: true when any returned item used fuzzy matching
 * - wasTruncated: true if rawQuery exceeded MAX_QUERY_LENGTH
 * - normalizedQuery: cleaned query string used for matching
 */
export function searchCompanies(index, rawQuery, filters = {}) {
  const { state = '', status = '' } = filters;
  const safeRaw = typeof rawQuery === 'string' ? rawQuery : '';
  const wasTruncated = safeRaw.length > MAX_QUERY_LENGTH;
  const capped = wasTruncated ? safeRaw.slice(0, MAX_QUERY_LENGTH) : safeRaw;
  const cleanedQuery = normalizeWhitespace(capped);

  if (!index || !Array.isArray(index.entries)) {
    return {
      results: [],
      hasApproximateMatches: false,
      wasTruncated,
      normalizedQuery: '',
    };
  }

  // Filter-only browsing mode (no text query)
  if (!cleanedQuery) {
    if (!state && !status) {
      return {
        results: [],
        hasApproximateMatches: false,
        wasTruncated,
        normalizedQuery: '',
      };
    }

    const filtered = index.entries
      .filter((entry) => matchesFilters(entry.company, state, status))
      .map((entry) => ({
        company: entry.company,
        tier: 0,
        score: 0,
        matchReason: null,
        isApproximate: false,
      }))
      .sort(compareMatches);

    return {
      results: filtered,
      hasApproximateMatches: false,
      wasTruncated,
      normalizedQuery: '',
    };
  }

  const normQuery = normalizeSearchText(cleanedQuery);
  const normCinQuery = normalizeCin(cleanedQuery);
  const cinQueryCandidate = isCinLike(normCinQuery);
  const allTokens = normQuery.split(' ').filter((token) => token.length >= 2);
  const distinctiveTokens = getDistinctiveTokens(normQuery);

  const resultMap = new Map();

  for (const entry of index.entries) {
    // Tier 0: Exact CIN match
    if (normCinQuery && entry.normCin === normCinQuery) {
      upsertResult(resultMap, entry, 0, 0, 'cin', false);
      continue;
    }

    // Tier 1: Exact registered name match (handles Pvt Ltd <-> Private Limited)
    if (normQuery && entry.normName === normQuery) {
      upsertResult(resultMap, entry, 1, 0, 'name', false);
      continue;
    }

    // Tier 2: Exact previous name match
    if (normQuery && entry.normOldName && entry.normOldName === normQuery) {
      upsertResult(resultMap, entry, 2, 0, 'old_name', false);
      continue;
    }

    // Tier 3: CIN prefix or alphanumeric substring (e.g. "U16488" or "100685")
    if (cinQueryCandidate) {
      if (entry.normCin.startsWith(normCinQuery)) {
        upsertResult(resultMap, entry, 3, 0, 'cin', false);
        continue;
      }
      if (entry.normCin.includes(normCinQuery)) {
        upsertResult(resultMap, entry, 3, 0.2, 'cin', false);
        continue;
      }
    }

    // Tier 4: Substring / prefix match on registered name
    if (normQuery && entry.normName.includes(normQuery)) {
      const isPrefix = entry.normName.startsWith(normQuery);
      upsertResult(resultMap, entry, 4, isPrefix ? 0 : 0.2, 'name', false);
      continue;
    }

    // Tier 5: Substring / prefix match on previous name
    if (normQuery && entry.normOldName && entry.normOldName.includes(normQuery)) {
      const isPrefix = entry.normOldName.startsWith(normQuery);
      upsertResult(resultMap, entry, 5, isPrefix ? 0 : 0.2, 'old_name', false);
      continue;
    }

    // Tier 6: Multi-word out-of-order token match inside name or old_name
    if (allTokens.length >= 2) {
      const tokensToCheck =
        distinctiveTokens.length > 0 ? distinctiveTokens : allTokens;
      if (tokensToCheck.every((t) => entry.normName.includes(t))) {
        upsertResult(resultMap, entry, 6, 0, 'name', false);
        continue;
      }
      if (
        entry.normOldName &&
        tokensToCheck.every((t) => entry.normOldName.includes(t))
      ) {
        upsertResult(resultMap, entry, 6, 0.15, 'old_name', false);
      }
    }
  }

  // Tier 7: Run Fuse.js fuzzy fallback only when no direct/token match exists
  // (avoids flooding exact matches with dozens of loosely related suffix/sector hits).
  if (resultMap.size === 0 && normQuery.length >= 2) {
    if (normQuery.length <= FUSE_MAX_PATTERN_LENGTH) {
      runSinglePatternFuzzy(index, normQuery, normCinQuery, resultMap);
    } else {
      runTokenizedFuzzy(index, normQuery, resultMap);
    }
  }

  // Apply State & Status filters and sort deterministically
  const ranked = [];
  let hasApproximateMatches = false;

  for (const item of resultMap.values()) {
    if (!matchesFilters(item.company, state, status)) continue;
    ranked.push(item);
    if (item.isApproximate) hasApproximateMatches = true;
  }

  ranked.sort(compareMatches);

  return {
    results: ranked,
    hasApproximateMatches,
    wasTruncated,
    normalizedQuery: normQuery,
  };
}
