# TaxiP Yaoundé — Taxi Fare Recommendation Platform

TaxiP is a mobile-friendly web application that recommends a reasonable taxi fare between two places in Yaoundé. It uses the median of matching community fare reports from the last 90 days. If fewer than three matching reports exist, it uses the examination's distance-based fallback formula and labels the result as an estimation.

> **Important:** TaxiP provides an indicative recommendation, not an official fare or a guaranteed price. Passengers should agree on the fare with the driver before departure. The 30 records in `db/seed.sql` are illustrative sample data for development, not verified passenger reports.

## Stack

- Frontend: HTML5, CSS3, vanilla JavaScript
- Backend: Node.js built-in HTTP server / serverless handler
- Database: MySQL 8.0.16+
- MySQL driver: mysql2
- Version control: Git and GitHub
- Deployment target: Vercel (Node.js functions + static frontend)

The exam allows Node.js. The implementation uses native Node.js HTTP APIs to keep the backend lightweight; the three required API routes are implemented in `server/app.js`.

## Features

- Load Yaoundé locations from `GET /api/places`.
- Select origin, destination, shared seat (`place`) or private ride (`course`), and day or night.
- Calculate a recommendation using matching reports from the last 90 days.
- Use the median when at least three matching reports exist.
- Use the exam fallback formula when fewer than three reports exist.
- Submit a fare report with server-side and database validation.
- Refresh the recommendation after a matching report is submitted.
- Responsive layout for mobile, tablet and desktop.

## Business rules implemented

1. Ride type: `place` (shared seat) or `course` (private ride).
2. Period: `day` or `night`.
3. Matching reports must have the same origin, destination, ride type and period and be within the last 90 days.
4. At least 3 matching reports: use their median and round to the nearest 50 FCFA.
5. Fewer than 3 matching reports: show an estimation. Shared ride: `300 + 50 × max(0, distanceKm − 3)`. Private ride: `2000 + 250 × distanceKm`. Multiply this fallback amount by `1.2` at night, then round to the nearest 50 FCFA.
6. Distance uses the Haversine straight-line formula between stored coordinates.
7. A report must be from 100 to 10,000 FCFA and origin must differ from destination.

**Interpretation note:** The night multiplier is applied to the fallback formula. When three or more reports exist for the night period, those reports already represent fares actually paid at night, so their median is used without applying a second multiplier.

## Project structure

```text
TaxiP/
├── api/index.js             # Vercel serverless entry point
├── db/schema.sql            # MySQL schema, keys and CHECK constraints
├── db/seed.sql              # 10 places and 30 illustrative fare reports
├── docs/                    # Part A written answers and deployment notes
├── public/
│   ├── index.html
│   ├── css/styles.css
│   └── js/app.js
├── server/
│   ├── app.js                # API routes and static file handler
│   ├── db.js                 # MySQL connection pool
│   ├── estimator.js          # Haversine, median and fare calculation
│   └── index.js              # Local development server
├── tests/                    # Automated tests; no live database needed
├── .env.example             # copy to .env.local (never commit it)
├── .gitignore
├── AI_LOG.md
├── package.json
└── vercel.json
```

## Run locally

Requirements: Node.js 20+ and MySQL 8.0.16+.

1. Create an empty database named `taxip`: `CREATE DATABASE taxip CHARACTER SET utf8mb4;` (phpMyAdmin: New → `taxip` → utf8mb4). Select it, then run `db/schema.sql` (the file does not create or select a database itself).
2. In the same database, run `db/seed.sql` **once** (10 places and 30 sample reports).
3. Copy `.env.example` to `.env.local` and set `DATABASE_URL`. XAMPP default: `mysql://root:@localhost:3306/taxip`.
4. Install packages and start the application:

```bash
npm install
npm test
npm start
```

5. Open `http://localhost:3000`.

Do not commit `.env.local`. The `.gitignore` excludes `.env*` files (except `.env.example`) and dependency folders. `npm test` also runs the real-database tests when `DATABASE_URL` is set. Quick check after starting: open `http://localhost:3000/api/health`, it must answer `{"status":"ok","database":"connected"}`.

## Environment variables

Use either a connection URL or individual MySQL variables:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=taxip
DB_SSL=false
PORT=3000
```

For a hosted MySQL database, set `DATABASE_URL` to a MySQL connection URL (`mysql://user:password@host:3306/database`) and set `DB_SSL=true` if your provider requires TLS. Do not put real credentials in GitHub, README, screenshots or commits.

## API documentation

### `GET /api/places`
Returns all places ordered by name.

Example response:

```json
{
  "places": [
    { "id": 1, "name": "Poste Centrale", "neighbourhood": "Centre-ville", "latitude": 3.8667, "longitude": 11.5167 }
  ]
}
```

### `GET /api/estimate?from=1&to=2&type=place&period=day`
Returns the route, straight-line distance, recommended price, `priceRange` (min/max), report count, source (`community` or `estimate`) and explanation. Valid types are `place` and `course`; valid periods are `day` and `night`.

### `GET /api/health`
Returns `{"status":"ok"}` when the database answers (503 otherwise). Useful to test a deployment.

### `POST /api/reports`
JSON body:

```json
{
  "originId": 1,
  "destinationId": 2,
  "price": 500,
  "rideType": "place",
  "period": "day"
}
```

Returns HTTP `201` after a successful insert, or HTTP `400` / `404` with a useful error message for invalid input or unknown locations.

## Automated tests

Run `npm test`. Tests cover Haversine distance, odd/even median, rounding, shared/private fallback prices, night multiplier, median-vs-outlier behaviour, fallback labelling, and API route validation / report insertion using a fake database adapter. These tests do not prove that a remote MySQL provider or Vercel deployment is configured correctly; test those after adding your own database credentials.

## Deploy to Vercel

1. Push this public repository to GitHub.
2. Create a MySQL 8 database with a provider that allows external connections. Run `db/schema.sql` and `db/seed.sql` on that database.
3. Import the GitHub repository into Vercel. The included `vercel.json` routes `/api/*` to the Node function and serves files from `public/`.
4. In Vercel Project Settings → Environment Variables, set `DATABASE_URL` (and `DB_SSL=true` if required by the provider) for Production, Preview and Development as appropriate. Never add the secret to Git.
5. Deploy. Verify the production URL, `/api/health`, `/api/places`, an estimate request and a report submission.

The production application is end-to-end only after a real hosted MySQL database and its environment variables have been configured. No live URL or GitHub repository is claimed in this starter package; create and deploy them using the steps above.

## Git workflow required by the examination

Use your own GitHub account and create genuine commits (do not fabricate commit history):

```bash
git init
git add .
git commit -m "chore: initialize TaxiP project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/TaxiP.git
git push -u origin main

# Make several meaningful commits as you implement/review the application.
git checkout -b feature/night-fares
# Implement/test the night fallback fare and commit the change.
git add .
git commit -m "feat: apply night multiplier to fallback fares"
git push -u origin feature/night-fares
```

Then open a Pull Request from `feature/night-fares` to `main` on GitHub, review it, and merge it. The examiner requires at least six meaningful commits written by you; the commands above are a guide, not a claim that these remote actions have already happened.

## Examination task mapping

- Task 1: `docs/task-1-objective-and-state-of-art.md`
- Task 2: `docs/task-2-requirements.md`
- Task 3: `docs/task-3-features-actors-personas.md`
- Task 4: `db/schema.sql`, `db/seed.sql`, `docs/task-4-database-design.md`
- Task 6: `public/index.html`, `public/css/styles.css`
- Task 7: `server/app.js`, `server/estimator.js`, `server/db.js`, `api/index.js`
- Task 8: `public/js/app.js`
- Task 9: `.gitignore`, `AI_LOG.md`, this README and the Git workflow above
- Task 10: `vercel.json` and deployment instructions above

**There is no Task 5 in the supplied examination pages. Task numbering has deliberately not been changed.**
