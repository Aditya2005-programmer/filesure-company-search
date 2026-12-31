
# FileSure Company Search — Project Architecture

## Tool
Google Antigravity

## Project
FileSure Company Search

## Conversation Name
FileSure Company Search App Architecture

## Conversation ID
21c6edbc-12f7-40c4-8621-66e1d195c027

## Original Conversation
3. Proposed Architecture

Clean, minimal Vite + React (JS) + Tailwind CSS structure with strict separation between data loading, search logic, formatting, and UI:

text
filesure-company-search/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── companies.csv              # Original CSV moved unmodified
└── src/
    ├── main.jsx
    ├── index.css                  # Tailwind + design tokens (navy/slate/blue, typography)
    ├── App.jsx                    # Top-level layout & state orchestration
    ├── hooks/
    │   └── useCompanyData.js      # Fetch (BASE_URL + AbortController), PapaParse, validate, retry
    ├── lib/
    │   ├── csvParser.js           # Header validation, row validation, derived search index fields
    │   ├── searchEngine.js        # Hybrid exact/normalized + Fuse.js search & ranking + match metadata
    │   └── formatters.js          # Safe en-IN INR currency, UTC-safe date, status styling map
    └── components/
        ├── Header.jsx             # Brand header + clear fictional-dataset disclaimer badge
        ├── SearchControls.jsx     # <search> landmark, input with clear btn, long-input notice, State & Status selects
        ├── StatusBanner.jsx       # Loading skeleton, error state (with Retry), active filter summary / aria-live count
        ├── EmptyState.jsx         # Purposeful initial state with 4 real CSV example queries + no-results state
        ├── CompanyResults.jsx     # Responsive container: table (desktop lg+) & cards (mobile/tablet)
        ├── CompanyRow.jsx         # Table row showing all 7 fields + match-reason badge
        ├── CompanyCard.jsx        # Scannable mobile/tablet card showing all 7 fields + match-reason badge
        ├── StatusBadge.jsx        # Color + text badge for Active / Amalgamated / Strike Off / Under Liquidation
        ├── Pagination.jsx         # Lightweight pagination (20/page) when result set exceeds one page
        └── Footer.jsx             # Subtle disclosure (600 fictional companies; not connected to live MCA)

Data & Search Flow

Original CSV records remain untouched for display. Each record is wrapped with internal search-only normalized fields (normName, normOldName, normCin, core name tokens) where Pvt ↔ Private, Ltd ↔ Limited, (India) → India, whitespace is collapsed, and CIN separators/casing are stripped.
Search pipeline (searchEngine.js):
Apply State and Status filters first (cheap exact match on clean enum fields; dropdown options are derived directly from the loaded CSV).
If query is empty and filters are empty → render the empty state.
If query is empty and at least one filter is active → show filtered companies sorted by name (then company_number).
If query is non-empty:
Exact/prefix/substring matches on normalized company_number (handles lowercase, spaces, hyphens, partial CIN suffixes like 100685).
Exact/substring matches on canonical and normalized name and old_name (so Everline Foods Private Limited finds Everline Foods Pvt Ltd, and vice versa).
Fuzzy matching via Fuse.js (ignoreLocation: true, weighted name / old_name / normalized forms / company_number, carefully tuned threshold and minMatchCharLength: 2).
Merge & deduplicate by company_number, keeping the strongest match score and recording a match reason (CIN, Company name, Previous name, or Approximate match) so overlapping current/previous names are immediately clear to the user.
Design tokens: White (#FFFFFF) and subtle grey (#F8FAFC / #F1F5F9) surfaces, deep navy typography (#0F172A / #334155), restrained blue accent (#1D4ED8 / #2563EB), clean sans-serif UI font with tabular-nums for CIN/date/capital alignment, generous spacing, subtle borders over heavy shadows, and full WCAG AA contrast.
4. Potential Technical Problems & Mitigations
Fuse.js 32-character Bitap limit & long inputs: Full company names in this CSV reach 45 characters (old_name up to 37), and pasted queries can be arbitrarily long. Running raw long strings through Fuse.js degrades match accuracy or hurts performance.
Mitigation: Sanitize & collapse whitespace, enforce a safe processing cap (e.g., hard cap input at 300 chars or process up to a safe limit with a subtle non-blocking note), run full-length exact/normalized substring matching first, and for Fuse.js queries > 32 chars match meaningful tokens (each ≤ 32 chars) and score combined hits.
Abbreviation asymmetry (Pvt Ltd vs Private Limited): 35/90 old_name rows use Pvt Ltd, while 0/600 name rows do.
Mitigation: Expand/normalize pvt/ltd in search-only shadow fields while always displaying the original CSV value.
Duplicate names & old_name collisions: 132 duplicate name values (8 colliding (name, state, status) pairs) and 29 old_name values that equal another company's current name.
Mitigation: Never deduplicate by name; key by company_number; always show CIN, state, incorporation date, status, paid-up capital, and Formerly: ...; badge why a record matched (especially Matched previous name).
Fuzzy noise from common legal suffixes: Typing Private Limited or India matches ~506 / ~211 rows and buries relevant hits.
Mitigation: Rank exact/prefix/substring hits ahead of fuzzy hits, tune threshold (e.g. 0.3–0.35) against real queries from this CSV, and weight core name tokens appropriately.
Vite/SPA returning index.html with HTTP 200 on missing CSV: If /companies.csv fails to route correctly, PapaParse can silently parse HTML as rows.
Mitigation: Fetch via ${import.meta.env.BASE_URL}companies.csv (subpath-safe), check response.ok and content-type, validate all 7 required headers explicitly, and pass raw CSV text to Papa.parse.
React StrictMode double fetch & race conditions:
Mitigation: Use AbortController in useCompanyData and ignore aborted errors.
Date timezone shift: new Date('2023-07-22') can display 21 Jul 2023 in negative UTC offsets.
Mitigation: Format ISO dates explicitly in UTC (timeZone: 'UTC') or split YYYY-MM-DD manually.
Responsive table overflow & accessibility:
Mitigation: Switch cleanly from structured cards (mobile/tablet) to a horizontal-safe table (lg+), use semantic landmarks (<search>, <main>, <table> with scope="col"), wired <label>s, aria-live="polite" result announcements, visible focus rings, and text+color status badges.
Honest scope & no unnecessary features: No live MCA claims, no paid APIs, no auth/bookmarks/exports/dark mode toggle.
5. Implementation Plan & Testing Steps
Scaffold & dependencies
Initialize Vite (React, JS) + Tailwind CSS + fuse.js + papaparse in /d:/Projects/filesure-company-search without overwriting companies.csv.
Move companies.csv → public/companies.csv and verify its SHA-256 hash is unchanged.
Core data & search modules
Build src/lib/formatters.js, src/lib/csvParser.js, src/lib/searchEngine.js, and src/hooks/useCompanyData.js.
UI components & styling
Configure index.html and src/index.css with enterprise SaaS palette, typography, and focus styles.
Build all components listed in Section 3 (Header, SearchControls, StatusBanner, EmptyState, CompanyResults, CompanyRow, CompanyCard, StatusBadge, Pagination, Footer) and wire them in App.jsx.
Automated unit tests (optional vitest dev dependency — lightweight, zero runtime impact)
Test csvParser on valid header/rows, missing required header, HTML payload rejection, and empty CSV.
Test formatters on paid_up_capital_inr boundaries (200000, 49900000, invalid input) and UTC-safe date formatting.
Test searchEngine against the real public/companies.csv:
Exact & partial name match (including Orchidale Electricals (India) Private Limited, 45 chars).
old_name match both exact (Everline Foods Pvt Ltd) and expanded (Everline Foods Private Limited).
old_name vs name overlap (Udayan Healthcare Limited surfaces both the current company and Vasundhra Packaging Limited with distinct match reasons).
CIN match: exact, lowercase, spaces/hyphens, partial suffix (100685), single-character typo.
Misspelled queries (Sahydriya, Manthn Logistcs, Bluepek).
Duplicate disambiguation (Manthan Logistics Private Limited returns all 5 records distinctly).
State + Status combined filters, no-results state, and long input safety (500+ chars, repeated whitespace, special characters like ' ^ $ ! | () [] *).
Build & manual browser verification
Run npm run build and verify dist/companies.csv is bundled unchanged.
Test responsive layouts at mobile (375px), tablet (768px), and desktop (1280px / 1440px).
Verify loading state, simulated error state (missing/corrupt CSV + Retry), initial empty state, no-results state (with Clear filters button), keyboard-only navigation, focus indicators, and screen-reader labels / aria-live count updates.
Check console for zero errors/warnings.
Two Quick Confirmations Before I Start
Initial state: I recommend showing a purposeful search-first empty state on load (with 4 clickable real examples demonstrating duplicate names, old_name, CIN, and typo tolerance), while showing live results as soon as the user types or chooses a State/Status filter. Would you prefer that, or showing all 600 companies paginated on load?
File move & tests: Is it okay to move companies.csv from the root to public/companies.csv (verified identical) and add vitest as a dev dependency for automated search/parser unit tests?

Let me know if this plan looks good and I'll proceed with implementation.

The architecture plan is approved. Now implement the initial application.

Tasks:
1. Set up a React + Vite JavaScript application.
2. Configure Tailwind CSS using its current recommended Vite setup.
3. Install Fuse.js and PapaParse.
4. Load the original CSV from /companies.csv.
5. Parse the CSV safely and handle loading and parsing errors.
6. Identify the correct data fields using the actual CSV headers.
7. Build reusable React components.
8. Create a professional responsive application shell.
9. Add a clean header with FileSure branding (do not copy or misrepresent the official logo).
10. Add a prominent company search area.
11. Add state and status filter controls.
12. Display company results in a professional responsive layout.
13. Add loading, empty, error and no-results states.

Create maintainable files and folders. Avoid putting the whole application in App.jsx.

After implementation:
- Run npm run build.
- Fix all build errors.
- Explain the files created and how the application works.
- Do not claim the app is tested until you actually run it.

Installing the npm dependencies (react, react-dom, fuse.js, papaparse, vite, @vitejs/plugin-react, tailwindcss, and @tailwindcss/vite) — I'll run the production build and inspect the search behavior once that finishes.

Waiting for the CSV bundle hash check and core search/parser module smoke check to finish.

The initial FileSure Company Search application has been implemented and builds cleanly with npm run build.

Files Created & Moved

Project config & dataset

companies.csv — original CSV moved unmodified into public/ (SHA-256 unchanged: FAD7D590EC092E0FD3C67A2CD499B39F7E7A84906CFC5357FDE6277B1A572E09).
package.json — React ^19.3.1, React DOM ^19.3.1, Fuse.js ^7.5.0, PapaParse ^5.7.2, Vite ^8.4.6, @vitejs/plugin-react ^6.4.0, Tailwind CSS ^4.3.5, @tailwindcss/vite ^4.3.5.
vite.config.js — Vite config using @vitejs/plugin-react and @tailwindcss/vite.
index.html & src/main.jsx — document shell and React entry point.
src/index.css — Tailwind CSS v4 import (@import "tailwindcss";), sans/mono font stacks, slate/navy base styles, and :focus-visible outlines.

Data, search & formatting modules

src/lib/csvParser.js — validates the 7 exact CSV headers (company_number, name, old_name, state, incorporated, status, paid_up_capital_inr), rejects empty files and HTML fallback responses, skips malformed/duplicate rows with non-fatal warnings, preserves original display values, and provides search-only normalization helpers (Pvt → private, Ltd → limited, punctuation stripping, CIN normalization).
src/lib/formatters.js — en-IN INR currency formatting (₹1,42,00,000), compact lakh/crore sub-labels (₹1.42 Cr, ₹2 L), and UTC-safe YYYY-MM-DD date formatting (22 Jul 2023).
src/lib/searchEngine.js — hybrid exact/normalized + Fuse.js search engine with dedicated single-field Fuse indices (nameFuse, oldNameFuse, cinFuse), ignoreFieldNorm: true (prevents bias against longer company names), safe 240-char query capping, and token-based fuzzy fallback for queries longer than 32 characters.
src/hooks/useCompanyData.js — fetches ${import.meta.env.BASE_URL}companies.csv with AbortController, checks HTTP status and text/html content-type, parses via parseCompaniesCsv, and exposes retry().

UI components & app shell

src/App.jsx — state orchestration (useDeferredValue for responsive typing, memoized search index, filter resets, pagination at 20 results/page).
src/components/Header.jsx — original geometric document-search SVG mark (not FileSure's official logo), FileSure / Company Search branding, and demo dataset badge.
src/components/SearchControls.jsx — <search> landmark with labeled type="search" input, clear button, 240-char counter, long-query status notice (> 120 chars), State & Status <select> filters populated from the CSV, and Reset filters button.
src/components/StatusBanner.jsx — LoadingState skeleton, ErrorState with retry button, and ResultsSummary with aria-live="polite" result count, approximate-match indicator, and CSV import warnings.
src/components/EmptyState.jsx — InitialEmptyState (dataset totals + 4 real CSV example query buttons) and NoResultsState (with Clear filters only and Reset search & filters actions).
src/components/CompanyResults.jsx, src/components/CompanyRow.jsx, src/components/CompanyCard.jsx — desktop table (lg+, overflow-x-auto) and mobile/tablet card grid (< lg), displaying all 7 CSV fields keyed by company_number.
src/components/StatusBadge.jsx & src/components/MatchBadge.jsx — dot+text status pills (Active, Amalgamated, Under Liquidation, Strike Off) and match-source badges (Matched CIN, Current name, Previous name, and approximate variants).
src/components/Pagination.jsx & src/components/Footer.jsx — minimal pagination controls and footer disclosing the fictional local dataset (not connected to live MCA).
How It Works
On mount, useCompanyData fetches /companies.csv (using Vite's BASE_URL), rejects non-OK or HTML responses, and parses/validates all 600 rows with PapaParse.
buildSearchIndex constructs three separate Fuse.js indices (normName, normOldName on the 90 renamed records, and normCin) so unmatched fields do not dilute typo scores.
On each query/filter change, searchCompanies ranks matches in deterministic tiers: exact CIN → exact registered name (Pvt Ltd ↔ Private Limited normalized) → exact previous name → CIN prefix/substring → name substring → previous-name substring → out-of-order token match → Fuse.js fuzzy fallback (single-pattern for ≤ 32 chars, deduplicated token-level for > 32 chars). Fuzzy fallback runs only when no direct/token hits exist so exact matches are not buried under suffix/sector noise.
State and Status filters apply cleanly, results render paginated at 20 per page, and empty, loading, error, and no-results states are handled explicitly.