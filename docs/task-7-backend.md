# Task 7 — Backend API functions

The backend is implemented in `server/app.js`, with fare calculations in `server/estimator.js` and MySQL access in `server/db.js`.

1. `GET /api/places`: selects all places and returns JSON.
2. `GET /api/estimate?from=&to=&type=&period=`: validates query parameters, loads the two places, calculates Haversine distance, retrieves matching reports from the last 90 days and returns the median or fallback estimation as JSON.
3. `POST /api/reports`: parses JSON, validates place IDs, different origin/destination, ride type, period and price range, then inserts the report and returns HTTP 201. Invalid input returns HTTP 400; unknown locations return HTTP 404.

The MySQL queries use placeholders (`?`) rather than concatenating user input into SQL. The database schema repeats important validation using foreign keys and CHECK constraints.
