
# FileSure Company Search — Testing, Debugging and README

## Tool
Google Antigravity

## Project
FileSure Company Search

## Original Conversation

All 6 scenarios were verified in the live browser at http://localhost:5173/ with zero console errors or warnings. Core search, disambiguation, filtering, and pagination all passed; during visual inspection, 3 minor UI bugs were found and fixed (no changes were made to search/CSV logic).

Scenario Verification Results

Previous-name search (Harbourly Electricals Private Limited, no filters) — PASS

Summary: Showing 1–7 of 7 companies for “Harbourly Electricals Private Limited”
Distinguishes current vs. former names clearly:
Current name (4 rows): Harbourly Electricals Private Limited (U78609RJ2019PTC145210, Rajasthan, Active), Harbourly Electricals India Limited (U53661WB1995PLC121783, West Bengal, Active), Harbourly Electricals India Private Limited (U35672MH2006PTC114659, Maharashtra, Active), Harbourly Electricals Limited (U51316GJ2005PLC151786, Gujarat, Active).
Previous name (3 rows, including Pvt Ltd normalization): Manthan Logistics Private Limited (U16488TG1997PTC100685, Formerly: Harbourly Electricals Private Limited), Vasundhra Healthcare Private Limited (U80635KL2019PTC169733, Formerly: Harbourly Electricals Pvt Ltd), Yashodeep Foods Limited (U24342WB1990PLC180556, Formerly: Harbourly Electricals Limited, Under Liquidation).

Exact CIN search (U16488TG1997PTC100685) — PASS

Summary: Showing 1–1 of 1 company for “U16488TG1997PTC100685”
Returns Manthan Logistics Private Limited (Formerly: Harbourly Electricals Private Limited, Telangana, 23 Oct 1997, Active, ₹4,29,00,000 (₹4.29 Cr)) with the Matched CIN badge.

Typo-tolerant search (Sahydriya) — PASS

Summary: Showing 1–20 of 24 companies for “Sahydriya” with the Includes approximate matches pill in the summary header.
Page 1 shows 20 Approx. name badges; Page 2 shows 2 Approx. name and 2 Approx. previous name matches (Orchidale Steels India Private Limited and Yashodeep Chemicals Private Limited).
Pagination displays Page 1 of 2 (Previous disabled, Next enabled).

Partial CIN search — PASS

100685 → Showing 1–1 of 1 company for “100685” (Manthan Logistics Private Limited, U16488TG1997PTC100685, Matched CIN).
U16488 → Showing 1–1 of 1 company for “U16488” (Manthan Logistics Private Limited, U16488TG1997PTC100685, Matched CIN).

State & status filters combined with search — PASS

Manthan Logistics Private Limited alone → Showing 1–7 of 7 companies.
Combined with Telangana + Active → Showing 1–2 of 2 companies:
U16488TG1997PTC100685 (23 Oct 1997, ₹4,29,00,000, Formerly: Harbourly Electricals Private Limited)
U98736TG2000PTC157129 (05 Dec 2000, ₹3,28,00,000, Formerly: Harbourly Trading Pvt Ltd)
Combined with Telangana + Strike Off → clean no-results card with Clear filters only and Reset search & filters buttons.
Sahydriya (from Page 2) + Rajasthan → Showing 1–6 of 6 companies for “Sahydriya” · Rajasthan, page resets to 1, and pagination hides automatically.

Result counts & pagination updates — PASS

Sahydriya: clicking Next updated summary to Showing 21–24 of 24 companies for “Sahydriya”, Page 2 of 2 (Previous enabled, Next disabled).
Filter-only browsing (Delhi): Showing 1–20 of 70 companies · Delhi (Page 1 of 4) → Next updated to Showing 21–40 of 70 companies · Delhi (Page 2 of 4) → adding Active updated to Showing 1–20 of 42 companies · Delhi · Active and reset to Page 1 of 3.

Match distinction review: Current name (blue pill), Previous name (indigo pill + soft indigo tint + indigo Formerly: label), Matched CIN (neutral slate pill), and Approx. name / Approx. previous name / Includes approximate matches badges are clearly distinguishable.

(Minor note: one aborted initial request to /companies.csv occurs on dev mount because React StrictMode mounts/unmounts once in development, immediately followed by the successful 200 OK load; zero console errors or warnings.)

Confirmed UI Bugs Found & Fixed

Duplicate clear × icon inside the search bar

Chromium's native <input type="search"> cancel icon rendered alongside the custom Clear search query button.
Fixed in src/index.css by hiding ::-webkit-search-cancel-button / ::-webkit-search-decoration while keeping the single accessible custom clear button.

Wrapped ▼ arrow inside State and Company status <select> dropdowns

The native picker triangle wrapped onto a second line below the label text (61.6px tall boxes).
Fixed in src/components/SearchControls.jsx and src/index.css by removing block from the <select> elements, adding appearance: none and select::picker-icon { display: none; content: ""; }, and rendering a single right-aligned inline SVG chevron.

Duplicate No matching companies found. text on zero results

The summary line repeated the empty-state card's <h2> heading right above it.
Fixed in src/components/StatusBanner.jsx by applying sr-only to the summary container when totalResults === 0, keeping the aria-live="polite" announcement for screen readers without visual duplication.
Post-Fix Verification
npm run build succeeded in 199ms (dist/index.html 0.72 kB, dist/assets/index-Ca9sxl3E.css 28.01 kB, dist/assets/index-BNJfQbQL.js 300.25 kB).
Re-verified in the live browser at http://localhost:5173/ (see final_step_34.png):
Single clear × button in the search input.
Both <select> dropdowns and Reset filters button align cleanly at 41.6px height with a single right-aligned inline chevron (and filtering by West Bengal updates results properly).
Zero-result state shows only the card heading visually while retaining the screen-reader live region.
Zero console errors or warnings.

Note: In this verification viewport (tablet width), the card layout was exercised; I did not test the >= 1024px desktop table layout or mobile 375px width yet — let me know if you'd like a quick check across those breakpoints as well.

Perform the final responsive and accessibility verification of FileSure Company Search.

Test the actual application in the browser at these exact viewport sizes:

1. Desktop: 1366 × 768
2. Tablet: 768 × 1024
3. Mobile: 375 × 812

Verify:
- Desktop company table layout.
- Mobile company card layout.
- No horizontal overflow.
- Search input and dropdown usability.
- Buttons and pagination fit correctly.
- Company details remain readable.
- Keyboard navigation and visible focus.
- No browser console errors.

Do not redesign the application unnecessarily. Fix only confirmed issues.

Then run npm run build again and provide actual test results and screenshots for desktop and mobile.

Verifying Tablet (768 × 1024) and Desktop (1366 × 768) layouts, keyboard navigation, focus states, overflow, and console output first — then I'll run the Mobile (375 × 812) check and capture the mobile screenshot.

Desktop (1366 × 768) and Tablet (768 × 1024) checks passed with zero overflow or console errors, and the desktop screenshot looks crisp. Waiting on the Mobile (375 × 812) verification pass now.

All three viewport checks passed in the live browser at http://localhost:5173/ with no confirmed issues, so no code changes were needed.

Viewport Verification Results
Viewport	Layout Mode	Horizontal Overflow	Result
Desktop (1366 × 768)	6-column <table> (1214.4px inside container, no table scroll)	None (body 1351.2px, main 1280px)	PASS
Tablet (768 × 1024)	2-column card grid (346.4px cards, table hidden)	None (body / main 752.8px)	PASS
Mobile (375 × 812)	Single-column card stack (328px cards, table hidden)	None (body / main 360px)	PASS

Detailed checks

Desktop (1366 × 768):
Search input (1166.4 × 49.6px) with single clear × button; State (517.38 × 41.6px), Company status (517.39 × 41.6px), and Reset filters (107.64 × 41.6px) align on one row with single inline chevrons.
Table renders all 6 columns (Company Name, CIN, State, Incorporated, Status, Paid-up Capital) with clear Current name vs. Previous name (Formerly: + subtle indigo row tint), Active / Under Liquidation badges, and right-aligned INR/compact capital.
Keyboard navigation: Tab moves cleanly through the search bar, clear button, State, Company status, Reset filters, the 4 empty-state example buttons, and Next pagination button — each showing a visible blue focus outline. Pressing Enter activates both example queries and pagination (Page 1 of 2 → Page 2 of 2).
Tablet (768 × 1024):
On Sahydriya (24 results), 2-column cards, side-by-side <select> dropdowns, full-width Reset filters button, and pagination (Page 1 of 2) all fit without clipping or overlap.
Mobile (375 × 812):
Empty state (stats bar, 4 stacked example query buttons, footer), Sahydriya (24 single-column cards, Page 1 of 2 pagination bar fitting on one row), and Harbourly Electricals Private Limited (7 single-column cards) all render with zero overflow.
Long 21-char CINs (e.g. U78609RJ2019PTC145210, U24342WB1990PLC180556), status pills, Formerly: lines, and paid-up capital remain readable.
Filtering (Sahydriya + Rajasthan → 6 results, + Active → 3 results), Reset filters, Clear search query, and keyboard focus rings (State, Reset filters) all work cleanly.
Console: Zero JavaScript console errors or warnings across all three viewports. (Only the expected dev-mode React StrictMode aborted initial CSV fetch precedes the completed load.)
Screenshots
Desktop (1366 × 768 — Harbourly Electricals Private Limited, 6-column table): final_step_68.png
Mobile (375 × 812 — Harbourly Electricals Private Limited, single-column cards & focus ring on Reset filters): final_step_97.png

Desktop 1366x768 screenshot

Mobile 375x812 screenshot

Final Production Build

npm run build succeeded in 207ms:

dist/index.html — 0.72 kB (gzip: 0.44 kB)
dist/assets/index-Ca9sxl3E.css — 28.01 kB (gzip: 6.31 kB)
dist/assets/index-BNJfQbQL.js — 300.25 kB (gzip: 94.54 kB)

The app is ready for submission. Let me know if you want a concise README.md documenting setup, architecture, dataset disclaimer, and search behavior for the reviewers.

Create a professional README.md for my FileSure Company Search project.

Include:

1. Project title and overview.
2. Problem statement and objectives.
3. Features:
   - Company-name search
   - Previous-name search
   - CIN exact and partial search
   - Fuse.js fuzzy matching
   - State and company-status filters
   - Duplicate-name disambiguation
   - Pagination
   - Responsive desktop, tablet and mobile layouts
4. Technology stack:
   React, Vite, JavaScript, Tailwind CSS, Fuse.js and PapaParse.
5. Actual project architecture and folder structure.
6. CSV dataset structure using the real seven column names.
7. Search algorithm and matching priority.
8. Local installation and execution instructions.
9. Production build instructions.
10. Deployment instructions for Vercel.
11. Actual testing performed and results.
12. Dataset disclaimer: 600 fictional records, not connected to the live MCA database.
13. Acknowledgement that AI coding tools were used during development.

Important:
- Inspect the actual source code and package.json.
- Do not invent features, test results, or deployment URLs.
- Do not include fake screenshots or AI conversation links.
- Keep the README professional and suitable for technical interview reviewers.

Created README.md based directly on the current project structure, package.json, vite.config.js, src/lib/searchEngine.js, public/companies.csv, and the verified CLI/browser/build results.

Included sections

Project title, overview, problem statement, and objectives.
Features (registered name, previous name, exact/partial CIN, Fuse.js fuzzy matching, state/status filters, duplicate-name disambiguation, pagination, responsive layouts, UI states, and accessibility).
Tech stack with exact dependency versions from package.json.
Actual folder structure and component/module data flow.
CSV schema using the 7 real headers (company_number, name, old_name, state, incorporated, status, paid_up_capital_inr) and verified dataset characteristics.
Search normalization rules, Tier 0–7 matching priority, dedicated single-field Fuse.js indices, and > 32-character token fallback.
Local installation/dev commands, npm run build / npm run preview with the latest bundle sizes, and Vercel static deployment steps (no placeholder deployment URL).
Actual testing performed (Node CLI checks, 6 live browser functional scenarios, Desktop 1366 × 768 / Tablet 768 × 1024 / Mobile 375 × 812 verification, and the bugs caught and fixed — noting honestly that no automated test runner is installed in package.json).
Fictional-dataset / non-live-MCA disclaimer and placeholder logo note.
AI coding tools acknowledgement (no fake screenshots or conversation links).

No application code was modified.