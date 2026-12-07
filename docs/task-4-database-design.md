# Task 4 — Database design

The database is named `taxip` and contains the two tables requested in the examination.

## Entity relationship description

- `places` stores the named locations and their coordinates.
- `fare_reports` stores the origin, destination, fare, ride type, period and report date.
- Each fare report references one origin and one destination in `places`.
- One place can be referenced by many reports as an origin or as a destination.

## Tables

### `places`

| Column | Type | Constraint / purpose |
|---|---|---|
| id | INT UNSIGNED | Primary key, auto increment |
| name | VARCHAR(100) | Required, unique |
| neighbourhood | VARCHAR(100) | Required |
| latitude | DECIMAL(10,7) | Required; CHECK between -90 and 90 |
| longitude | DECIMAL(10,7) | Required; CHECK between -180 and 180 |
| created_at | TIMESTAMP | Creation timestamp |

### `fare_reports`

| Column | Type | Constraint / purpose |
|---|---|---|
| id | BIGINT UNSIGNED | Primary key, auto increment |
| origin_id | INT UNSIGNED | Foreign key to `places.id` |
| destination_id | INT UNSIGNED | Foreign key to `places.id` |
| price | INT UNSIGNED | CHECK between 100 and 10,000 FCFA |
| ride_type | ENUM | `place` or `course` |
| period | ENUM | `day` or `night` |
| report_date | DATE | Defaults to current date |
| created_at | TIMESTAMP | Creation timestamp |

The schema includes primary keys, two foreign keys, a lookup index and CHECK constraints for coordinates, price and different origin/destination. `db/seed.sql` inserts 10 locations and 30 illustrative reports as requested. The sample reports are for testing only and must not be presented as verified real passenger data.

## Files

- `db/schema.sql`: creates the database and both tables.
- `db/seed.sql`: inserts the 10 places and 30 sample reports.
