# FileSure Company Search

A client-side company search and disambiguation web application built as a take-home assignment for **FileSure India Private Limited** (AI Builder Intern role). It searches a local CSV dataset of 600 fictional Indian companies by registered name, previous name, or Corporate Identification Number (CIN), with typo tolerance, filtering, pagination, and responsive layouts designed for Chartered Accountants, lawyers, and business owners.

> **Disclaimer:** This project uses a static local CSV dataset (`public/companies.csv`) containing **600 fictional Indian company records**. It is **not** connected to India's live Ministry of Corporate Affairs (MCA) database.

---

## Problem Statement & Objectives

Searching Indian corporate registries is error-prone in practice: multiple companies share identical or near-identical names, entities rename themselves (sometimes using `Pvt Ltd` vs. `Private Limited`), users paste CINs with inconsistent casing or spacing, and queries frequently contain typos or long pasted names exceeding naive fuzzy-search limits.

This application aims to:

- Enable accurate lookup by **registered company name**, **previous (old) name**, and **exact or partial CIN**.
- Tolerate **spelling mistakes** and corporate-suffix variations (`Pvt Ltd` ↔ `Private Limited`, `(India)` ↔ `India`).
- Present **distinguishing metadata** side by side so identically named companies can be separated reliably.
- Provide **state** and **company-status** filters that work both standalone and combined with text queries.
- Handle **loading, empty, error, no-results, and long-input** states cleanly with accessible controls across desktop, tablet, and mobile viewports.

---
## Live Demo

**Production URL:** [https://filesure-company-search-lyart-two.vercel.app/](https://filesure-company-search-lyart-two.vercel.app/)

**GitHub Repository:** [https://github.com/Aditya2005-programmer/filesure-company-search](https://github.com/Aditya2005-programmer/filesure-company-search)

The application is deployed on Vercel and available publicly.

## Features

- **Registered company-name search:** Exact, prefix, substring, and out-of-order multi-word matching against current names (`name`), with `Pvt Ltd` / `Private Limited` normalization and punctuation stripping.
- **Previous-name search:** Indexes former company names (`old_name`) so renamed companies remain discoverable alongside current-name matches, with indigo visual highlighting and a `Previous name` badge.
- **CIN exact & partial search:** Normalizes casing, spaces, hyphens, and separators for exact matches (e.g., `u16488 tg-1997 ptc 100685`), prefix/suffix lookups (e.g., `U16488` or `100685`), and single-character typo fallback.
- **Fuse.js fuzzy matching:** Dedicated single-field Fuse.js indices handle spelling mistakes (e.g., `Sahydriya` → `Sahyadriya`) without diluting scores across unmatched fields, and switch to deduplicated token-level matching for queries longer than 32 characters.
- **State & company-status filters:** Dropdown filters derived dynamically from the loaded CSV values (`10` states, `4` statuses) with reset support and `Clear filters only` recovery on zero-result filtered queries.
- **Duplicate-name disambiguation:** Never deduplicates by name; keys every result by unique `company_number` and displays all 7 CSV fields (`name`, `old_name`, `company_number`, `state`, `incorporated`, `status`, `paid_up_capital_inr`) plus a match-source badge (`Matched CIN`, `Current name`, `Previous name`, or approximate variants).
- **Pagination:** Client-side pagination at **20 results per page** with automatic reset to page 1 when the query or filters change.
- **Responsive layouts:** Clean 6-column comparison table on desktop (`lg+`, `>= 1024px`), 2-column card grid on tablet (`md`), and single-column card stack on mobile (`< md`).
- **Complete UI states & accessibility:** Loading skeleton, actionable error state with retry (catching HTTP errors, empty CSV, missing headers, and HTML fallback responses), search-first initial empty state with 4 real CSV example queries, no-results state, `240`-character safe query cap with long-query notice (`> 120` characters), semantic landmarks (`<search>`, `<main>`, `<table>` with `scope="col"`), wired `<label>` elements, `aria-live="polite"` result announcements, and visible `:focus-visible` outlines.

---

## Technology Stack

Versions taken directly from [package.json](package.json):

| Package | Version | Role |
| --- | --- | --- |
| React | `^19.3.1` | Component UI and state (`useMemo`, `useDeferredValue`, `useRef`) |
| React DOM | `^19.3.1` | Browser rendering |
| Vite | `^8.4.6` | Dev server and production bundler |
| JavaScript (ES Modules) | — | Application and search engine implementation (`"type": "module"`) |
| Tailwind CSS + `@tailwindcss/vite` | `^4.3.5` | Utility-first styling using Tailwind CSS v4's Vite plugin |
| Fuse.js | `^7.5.0` | Client-side approximate / fuzzy search |
| PapaParse | `^5.7.2` | CSV parsing and structural error reporting |

---

## Project Architecture & Folder Structure

The codebase separates data fetching/validation, search ranking, formatting, and presentational components rather than placing logic inside `App.jsx`:

```text
filesure-company-search/
├── index.html                        # Document shell and metadata
├── package.json                      # Dependencies and npm scripts
├── package-lock.json
├── vite.config.js                    # Vite + React + @tailwindcss/vite config
├── public/
│   └── companies.csv                 # Original unmodified dataset (600 records)
└── src/
    ├── main.jsx                      # React StrictMode mount point
    ├── index.css                     # Tailwind import, font tokens, focus & control rules
    ├── App.jsx                       # State orchestration, deferred search, pagination
    ├── hooks/
    │   └── useCompanyData.js         # Fetch (BASE_URL + AbortController), HTML/HTTP checks, retry
    ├── lib/
    │   ├── csvParser.js              # Header validation, row dedupe/skip warnings, normalizers
    │   ├── formatters.js             # en-IN INR currency, compact Cr/L label, UTC-safe dates
    │   └── searchEngine.js           # Hybrid tiered matcher + 3 dedicated Fuse.js indices
    └── components/
        ├── Header.jsx                # Original geometric mark, FileSure / Company Search header
        ├── SearchControls.jsx        # <search> input, clear button, long-query notice, filters
        ├── StatusBanner.jsx          # LoadingState, ErrorState, ResultsSummary (aria-live)
        ├── EmptyState.jsx            # InitialEmptyState (4 real examples) & NoResultsState
        ├── CompanyResults.jsx        # Responsive table (lg+) and card grid (< lg)
        ├── CompanyRow.jsx            # Desktop table row displaying all 7 CSV fields
        ├── CompanyCard.jsx           # Mobile/tablet card displaying all 7 CSV fields
        ├── StatusBadge.jsx           # Dot + text badge for company status
        ├── MatchBadge.jsx            # Badge indicating CIN, name, old_name, or approx. match
        ├── Pagination.jsx            # Previous / Next pagination bar (20 items/page)
        └── Footer.jsx                # Stack summary and fictional-dataset disclaimer
```

**Data flow:** `useCompanyData` fetches `${import.meta.env.BASE_URL}companies.csv`, verifies `response.ok` and that the response is not an HTML fallback document, then parses and validates the text via `parseCompaniesCsv`. `App.jsx` builds the search index once with `useMemo`, defers rapid typing via `useDeferredValue`, applies `searchCompanies`, and renders paginated results through `CompanyResults`.

---

## CSV Dataset Structure

`public/companies.csv` is UTF-8 encoded (without BOM), `61,117` bytes, with `1` header row and `600` company records (`0` malformed row counts, `0` non-ASCII characters). Original field values are preserved untouched for display; normalization occurs only on internal search fields.

Exact headers:

```text
company_number,name,old_name,state,incorporated,status,paid_up_capital_inr
```

| Column | Populated | Unique | Format / Details |
| --- | --- | --- | --- |
| `company_number` | 600 / 600 | 600 | 21-char CIN (`U\d{5}[A-Z]{2}\d{4}(PTC\|PLC)\d{6}`): 506 `PTC`, 94 `PLC` |
| `name` | 600 / 600 | 424 | Registered company name (20–45 chars). Contains **132 duplicate names** (up to 5 entities per name) and 20 rows with `(India)` |
| `old_name` | 90 / 600 | 86 | Previous name (20–37 chars; 510 blank). **35 of 90 use `Pvt Ltd`**, and **29 values also appear as another company's current `name`** |
| `state` | 600 / 600 | 10 | Delhi (70), Uttar Pradesh (70), Gujarat (67), Rajasthan (65), Karnataka (62), Maharashtra (60), West Bengal (57), Kerala (52), Tamil Nadu (52), Telangana (45) |
| `incorporated` | 600 / 600 | 584 | ISO `YYYY-MM-DD` dates from `1985-01-05` to `2024-12-17` (formatted in UTC to prevent timezone shifts) |
| `status` | 600 / 600 | 4 | `Active` (339), `Amalgamated` (91), `Strike Off` (85), `Under Liquidation` (85) |
| `paid_up_capital_inr` | 600 / 600 | 346 | Integer INR values from `200000` (`₹2,00,000` / `₹2 L`) to `49900000` (`₹4,99,00,000` / `₹4.99 Cr`) |

Notably, **8 distinct `(name, state, status)` pairs collide across 7 company names** — for example, two `Active` Telangana companies are both named `Manthan Logistics Private Limited`, distinguishable only by CIN, incorporation date, paid-up capital, and former name.

---

## Search Algorithm & Matching Priority

Implemented in [src/lib/searchEngine.js](src/lib/searchEngine.js) and [src/lib/csvParser.js](src/lib/csvParser.js).

### 1. Normalization (Search-Only)
- Strips invisible/control characters and collapses repeated whitespace.
- Lowercases text, replaces punctuation (including parentheses around `(India)`) with spaces, and expands whole-word abbreviations: `pvt` → `private`, `ltd` → `limited`, `co` → `company`.
- Normalizes CIN strings by uppercasing and stripping all non-alphanumeric characters (`[^A-Z0-9]`).
- Caps queries safely at `MAX_QUERY_LENGTH = 240` characters (displaying a non-blocking notice above `120` characters).

### 2. Deterministic Matching Tiers (Highest to Lowest)

| Tier | Match Rule | Match Badge |
| --- | --- | --- |
| `0` | Exact normalized `company_number` | `Matched CIN` |
| `1` | Exact normalized registered `name` | `Current name` |
| `2` | Exact normalized `old_name` | `Previous name` |
| `3` | CIN-like query (`>= 4` chars containing a digit): prefix ranked ahead of substring | `Matched CIN` |
| `4` | Prefix/substring match on normalized `name` | `Current name` |
| `5` | Prefix/substring match on normalized `old_name` | `Previous name` |
| `6` | All distinctive query tokens present (out of order) in `name`, then `old_name` | `Current name` / `Previous name` |
| `7` | **Fuse.js fuzzy fallback** (runs only when Tiers `0–6` produce 0 matches) | `Approx. name` / `Approx. previous name` / `Approx. CIN` |

Ties break by tier score, then alphabetically by `name`, then by `company_number`. State and status filters are applied after candidate matching so the Fuse.js indices never need to be rebuilt when dropdown filters change.

### 3. Fuse.js Design Choices
- **Three dedicated single-field indices** (`nameFuse` on `normName`, `oldNameFuse` on the 90 populated `normOldName` rows, and `cinFuse` on `normCin`) prevent weighted multi-key score dilution from missing `old_name` fields or unrelated CINs.
- **`ignoreLocation: true` & `ignoreFieldNorm: true`** ensure matches anywhere inside longer company names (such as `Orchidale Electricals (India) Private Limited`) are scored fairly without length penalty.
- **Thresholds:** `0.32` for `nameFuse` and `oldNameFuse` (`minMatchCharLength: 2`), `0.16` for `cinFuse` (`minMatchCharLength: 4`, applied only to CIN-like queries).
- **Queries > 32 characters:** Because Fuse.js Bitap uses 32-bit pattern masks, queries longer than 32 characters switch to tokenized fuzzy matching across up to 6 unique meaningful tokens (skipping legal stopwords unless all tokens are stopwords). Each token counts at most once per company across `name` and `old_name`.
- **Gated fallback:** Skipping Tier 7 when Tiers `0–6` already match prevents exact queries like `Manthan Logistics Private Limited` from being flooded with loosely related sector/suffix hits.

---

## Local Installation & Execution

**Prerequisites:** Node.js and npm (verified locally with Node `v24.21.0` and npm `11.19.0`).

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173/`).

---

## Production Build

```bash
npm run build
```

Preview the production bundle locally with:

```bash
npm run preview
```

Latest verified build output:
- `dist/index.html` — `0.72 kB` (gzip: `0.44 kB`)
- `dist/assets/index-Ca9sxl3E.css` — `28.01 kB` (gzip: `6.31 kB`)
- `dist/assets/index-BNJfQbQL.js` — `300.25 kB` (gzip: `94.54 kB`)
- `dist/companies.csv` — copied unchanged from `public/companies.csv`

---

## Deployment Instructions (Vercel)

This app is a static Vite SPA with no backend or environment variables required.

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. In Vercel, import the repository and select the **Vite** framework preset (if not auto-detected).
3. Use these build settings:
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
4. Deploy. `public/companies.csv` is bundled into `dist/companies.csv` and served directly at `/companies.csv` via Vite's `BASE_URL`.
   
**Live Production Deployment:** [https://filesure-company-search-lyart-two.vercel.app/](https://filesure-company-search-lyart-two.vercel.app/)

**Hosting:** Vercel (Hobby plan).

---

## Testing Performed & Actual Results

No automated test runner (e.g., Vitest or Jest) is installed in `package.json`. Verification was performed via Node CLI checks against the real CSV modules, production builds, and live browser testing at `http://localhost:5173/`.

### 1. Module & Dataset Checks (Node CLI)
- Verified `public/companies.csv` and `dist/companies.csv` share the identical SHA-256 hash (`FAD7D590EC092E0FD3C67A2CD499B39F7E7A84906CFC5357FDE6277B1A572E09`).
- Exercised `parseCompaniesCsv` against empty input, HTML payload fallback, and missing required columns (each threw the expected descriptive error), plus the real 600-row dataset (`600` records, `10` states, `4` statuses, `0` warnings).
- Exercised `formatCurrencyINR`, `formatCompactINR`, and `formatIncorporationDate` on boundary and invalid inputs (`₹1,42,00,000` / `₹1.42 Cr`, `₹2,00,000` / `₹2 L`, `22 Jul 2023`, invalid string fallback).
- Exercised `searchCompanies` across exact names, `old_name` exact & expanded (`Everline Foods Pvt Ltd` / `Everline Foods Private Limited`), `old_name`/`name` overlap (`Udayan Healthcare Limited`), normalized/partial/typo CINs, misspelled names (`Sahydriya`, `Manthn`, `Bluepek`, `Kaveriyaa`), 44–45 char queries, >240-char long input truncation, special regex/operator characters, and zero-result queries.

### 2. Live Browser Functional Verification (`http://localhost:5173/`)

| Scenario | Observed Result | Status |
| --- | --- | --- |
| Previous-name search: `Harbourly Electricals Private Limited` | `Showing 1–7 of 7 companies` (4 `Current name`, 3 `Previous name` including `Pvt Ltd` normalization, indigo `Formerly:` highlight) | PASS |
| Exact CIN search: `U16488TG1997PTC100685` | `Showing 1–1 of 1 company` (`Manthan Logistics Private Limited`, `Matched CIN`) | PASS |
| Typo-tolerant search: `Sahydriya` | `Showing 1–20 of 24 companies` with `Includes approximate matches` badge; `Page 1 of 2` (`Next` → `Showing 21–24 of 24`, `Page 2 of 2`, including 2 `Approx. previous name` hits) | PASS |
| Partial CIN search: `100685` and `U16488` | Both returned `Showing 1–1 of 1 company` (`Manthan Logistics Private Limited`, `Matched CIN`) | PASS |
| Combined filters: `Manthan Logistics Private Limited` + `Telangana` + `Active` | Narrowed `7` → `2` distinct records (`U16488TG1997PTC100685` and `U98736TG2000PTC157129`) | PASS |
| Zero-result combo: `Manthan Logistics Private Limited` + `Telangana` + `Strike Off` | Clean no-results card with `Clear filters only` and `Reset search & filters` buttons | PASS |
| Filter-only browsing & page reset: `Delhi` → Page 2 → `+ Active` | `70` companies (`Page 1 of 4` → `Page 2 of 4`), adding `Active` updated to `42` companies and reset to `Page 1 of 3`; `Sahydriya` Page 2 + `Rajasthan` updated to `6` companies and hid pagination | PASS |

### 3. Responsive & Accessibility Browser Verification

| Viewport | Layout & Checks | Horizontal Overflow | Console | Status |
| --- | --- | --- | --- | --- |
| **Desktop (`1366 × 768`)** | 6-column `<table>` fits container (`1214.4px`) without table scrolling; single-row filter bar (`41.6px` height); `Tab` / `Enter` navigation across search, clear, selects, reset, example buttons, and pagination with visible focus outlines | None (`body` `1351.2px`, `main` `1280px`) | 0 errors / warnings | PASS |
| **Tablet (`768 × 1024`)** | 2-column card grid (`346.4px` cards); controls and pagination (`Page 1 of 2`) fit without overlap | None (`body` / `main` `752.8px`) | 0 errors / warnings | PASS |
| **Mobile (`375 × 812`)** | Single-column card stack (`328px` cards); readable 21-char CINs, status badges, and capital; stacked controls and single-row pagination; working filters, reset, clear, and visible focus rings | None (`body` / `main` `360px`) | 0 errors / warnings | PASS |

*(Note: During development mode testing, React StrictMode intentionally aborts the first mount fetch to `/companies.csv` before immediately completing the second `200 OK` fetch.)*

### 4. Issues Caught & Fixed During Verification
- **Search engine:** Replaced a single weighted multi-key Fuse index (which diluted typo scores on `Sahydriya` and 1-character CIN typos) with three dedicated single-field Fuse indices using `ignoreFieldNorm: true`; gated Fuse fallback behind zero direct/token hits; and fixed per-token deduplication across `name` and `old_name` so `> 32`-character fuzzy queries cannot double-count tokens.
- **UI polish:** Hid Chromium's duplicate native `<input type="search">` cancel icon so only the custom clear button renders; fixed wrapped `<select>` picker arrows in Chrome by pairing `appearance: none` and `select::picker-icon` suppression with a right-aligned inline SVG chevron (aligning both dropdowns and `Reset filters` at `41.6px`); and made the zero-result summary line `sr-only` so `No matching companies found.` is not visually duplicated above the empty-state heading while remaining announced via `aria-live`.

---

## Dataset Disclaimer

- `public/companies.csv` contains **600 fictional Indian companies** supplied for the FileSure take-home assignment.
- This application is a **local demonstration prototype** and is **not** connected to India's live Ministry of Corporate Affairs (MCA) portal or any external/paid API.
- The geometric document-search icon in the header is an original placeholder mark and does not represent FileSure's official logo.

---

## AI Tooling Acknowledgement

AI coding tools were used during development to assist with architecture planning, implementation, debugging, and live verification review. All dataset inspection, search ranking behavior, build checks, and browser verification steps were inspected and confirmed against the actual source files and running application.
