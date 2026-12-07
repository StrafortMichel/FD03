-- TaxiP database schema. Target: MySQL 8.0.16+ / MariaDB 10.5+ (CHECK constraints enforced).
-- Create an empty database first (e.g. CREATE DATABASE taxip CHARACTER SET utf8mb4;), select it,
-- then run this file, then db/seed.sql. No database name is hard-coded so it also works on hosted MySQL.

CREATE TABLE IF NOT EXISTS places (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  neighbourhood VARCHAR(100) NOT NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_places_name (name),
  CONSTRAINT chk_places_latitude CHECK (latitude BETWEEN -90 AND 90),
  CONSTRAINT chk_places_longitude CHECK (longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS fare_reports (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  origin_id INT UNSIGNED NOT NULL,
  destination_id INT UNSIGNED NOT NULL,
  price INT UNSIGNED NOT NULL,
  ride_type ENUM('place', 'course') NOT NULL,
  period ENUM('day', 'night') NOT NULL,
  report_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_fare_lookup (origin_id, destination_id, ride_type, period, report_date),
  CONSTRAINT fk_fare_origin FOREIGN KEY (origin_id) REFERENCES places(id) ON DELETE RESTRICT,
  CONSTRAINT fk_fare_destination FOREIGN KEY (destination_id) REFERENCES places(id) ON DELETE RESTRICT,
  -- Note: ON UPDATE CASCADE must NOT be used here, MySQL forbids it on columns used in a CHECK constraint.
  CONSTRAINT chk_fare_price CHECK (price BETWEEN 100 AND 10000),
  CONSTRAINT chk_fare_different_places CHECK (origin_id <> destination_id)
) ENGINE=InnoDB;
