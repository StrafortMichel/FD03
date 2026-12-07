# Task 3 — Features, actors and personas

## Features derived from the requirements

| Feature | Description | Related requirements |
|---|---|---|
| F1 — Place selection | Load and display available Yaoundé places for origin and destination. | R1, R2 |
| F2 — Ride configuration | Choose shared/private ride and day/night period. | R3, R4 |
| F3 — Fare recommendation | Calculate the fare from the median or fallback formula. | R5, R6, R7 |
| F4 — Fare report submission | Submit the amount actually paid for a trip. | R8 |
| F5 — Input validation | Validate the price, route, ride type and period. | R9, R10 |
| F6 — Recommendation details | Display price, route, report count and estimate/community source. | R11 |
| F7 — Responsive interface | Adapt the application to mobile, tablet and desktop. | R12 |
| F8 — Feedback and error handling | Show loading states, success messages and API errors. | R13 |
| F9 — Secure configuration | Read database credentials from environment variables. | R14 |

## Four most important features

1. <u>F1 — Place selection</u>: a recommendation cannot be calculated without a valid origin and destination.
2. <u>F3 — Fare recommendation</u>: this is the main service provided by TaxiP.
3. <u>F4 — Fare report submission</u>: user reports create the community data used by the median.
4. <u>F5 — Input validation</u>: validation protects the database and prevents invalid or contradictory reports.

## Actors

| Actor | Role in the system |
|---|---|
| Passenger / Visitor | Selects a route and checks the recommended fare. |
| Contributor | Reports a fare actually paid; one person can be both passenger and contributor. |
| Administrator (future operational actor) | Maintains the list of places and monitors data quality. The examination MVP does not include an administrator login or dashboard. |

## Personas

**Persona 1 — Student:** A student who uses shared taxis several times a week. They want to know a reasonable price between their neighbourhood and campus before negotiating.

**Persona 2 — Visitor / Newcomer:** A person who has recently arrived in Yaoundé and does not know the usual fares between neighbourhoods. They need a quick and understandable price reference.

**Persona 3 — Regular passenger and contributor:** A resident who sometimes takes a private taxi. They want to compare a driver's proposed fare with previous prices and contribute the amount they actually paid.
