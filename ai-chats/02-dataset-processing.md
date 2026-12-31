
# FileSure Company Search — Dataset Processing

## Tool
Google Antigravity

## Project
FileSure Company Search

## Conversation Topics
- CSV dataset inspection
- Dataset loading and parsing
- CSV column validation
- Company record normalization
- Handling missing or malformed records
- Duplicate record handling
- Dataset integration with React

## Original Conversation

1. Project Folder Inspection
Contents: only companies.csv (61,117 bytes) — no package.json, src/, public/, or git repository yet.
Environment: Node v24.21.0, npm 11.19.0 (pnpm is not installed).
File encoding & structure: UTF-8 without BOM, LF line endings, 601 lines (1 header + 600 records), 0 malformed row lengths, 0 non-ASCII characters, 0 leading/trailing/double spaces.
2. CSV Structure & Field Analysis

Exact headers: company_number,name,old_name,state,incorporated,status,paid_up_capital_inr

Field	Filled	Unique	Format / Range	Key Observations
company_number	600 / 600	600	21-char CIN (^U\d{5}[A-Z]{2}\d{4}(PTC|PLC)\d{6}$)	506 PTC, 94 PLC. State code and year match state and incorporated in all 600 rows. Best unique identifier & React key.
name	600 / 600	424	20–45 chars (e.g. Orchidale Electricals (India) Private Limited)	132 duplicate names (up to 5 companies share the same name). 20 contain (India), 191 contain India, 0 use Pvt/Ltd.
old_name	90 / 600	86	20–37 chars (510 empty)	35 of 90 use Pvt Ltd (42 end with Private Limited, 13 with <sector> Limited). 4 duplicate old_name values. 29 old_name values match another company's current name (0 self-matches).
state	600 / 600	10	Delhi (70), Uttar Pradesh (70), Gujarat (67), Rajasthan (65), Karnataka (62), Maharashtra (60), West Bengal (57), Kerala (52), Tamil Nadu (52), Telangana (45)	Telangana consistently uses TG in CINs.
incorporated	600 / 600	584	ISO YYYY-MM-DD, 1985-01-05 to 2024-12-17	All valid calendar dates.
status	600 / 600	4	Active (339), Amalgamated (91), Strike Off (85), Under Liquidation (85)	Clean, controlled enum for filtering.
paid_up_capital_inr	600 / 600	346	Integer INR strings, 200000 (₹2 L) to 49900000 (₹4.99 Cr)	Needs en-IN formatting.

Notable disambiguation finding: 26 groups share the same name + state, and 8 (name, state, status) pairs collide across 7 company names — for example, two Manthan Logistics Private Limited rows are both Active in Telangana (U16488TG1997PTC100685, inc. 1997-10-23, ₹4.29 Cr, formerly Harbourly Electricals Private Limited vs. U98736TG2000PTC157129, inc. 2000-12-05, ₹3.28 Cr, formerly Harbourly Trading Pvt Ltd). Displaying all 7 fields clearly is essential.
