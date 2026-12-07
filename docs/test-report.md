# TaxiP test report

## Automated tests run in the build environment

Command: `node --test tests/*.test.js` (equivalent to `npm test`).

Result after the review of 7 December 2026: **20 tests passed, 0 failed** (14 unit/API tests with a fake database + 6 tests against a real MariaDB 10.11 database).

Coverage includes:
- Haversine distance (same point and plausible positive route distance).
- Median for odd and even report counts.
- Rounding to the nearest 50 FCFA.
- Shared and private fallback formulas.
- Night multiplier on fallback fares.
- Median behaviour when a very high outlier is present.
- Explicit estimate label when fewer than three reports exist.
- `GET /api/places` response.
- `GET /api/estimate` median response and identical-location validation.
- `POST /api/reports` price validation and successful insert response.
- Static frontend response from `/`.

API tests use a fake in-memory database adapter so they can run without a configured MySQL server. JavaScript files also passed `node --check` syntax validation.

## Tests still required by the project owner

A real MySQL server was not available in this build environment, and no personal database credentials or Vercel account were supplied. Before submitting the examination, run the schema and seed scripts against MySQL, start the application with your `.env`, verify all three APIs against the real database, and test the deployed Vercel URL end-to-end. The seed data is illustrative and should not be described as verified real-world fare reports.

## Review of 7 December 2026: problems found and fixed

| Problem found | Effect | Fix |
|---|---|---|
| `dotenv` was required by `server/index.js` and `api/index.js` but missing from `package.json` | `npm start` crashed with "Cannot find module 'dotenv'" | Added `dotenv` to dependencies |
| `db/schema.sql` used `ON UPDATE CASCADE` on foreign keys of columns also used in `CHECK (origin_id <> destination_id)` | MySQL/MariaDB refused to create `fare_reports`, so the API failed ("Could not load places") | Removed `ON UPDATE CASCADE` (default RESTRICT) |
| `schema.sql`/`seed.sql` hard-coded `CREATE DATABASE taxip_db` and `USE taxip_db` | Did not match `DATABASE_URL`; breaks on hosted databases | Removed; the database is chosen by the person running the scripts |
| Only `.env` was read, the exam asks for `.env.local`; `.env.example` was missing | Confusion and risk of committing secrets | New `server/env.js` loads `.env.local` then `.env`; `.env.example` added |
| The result card had no price range | Task 6 asks for recommended price, range, number of reports, label | API returns `priceRange`; card shows "Usual range" |
| A malformed URL (`/%E0%A4%A`) raised an uncaught error | Could crash the Node process | Handler wrapped in a safety net; returns 400 |
| README mentioned `/api/health` which did not exist | Broken deployment check | Endpoint added |
| After reporting a price for a different route than the one displayed, nothing refreshed | Task 8: refresh automatically | The estimate form is synchronised with the reported trip and refreshed |

Verified against a real database (schema + seed loaded, 10 places, 30 reports): all three endpoints, the Vercel entry `api/index.js`, and the full user flow in a browser at 390 px width.
