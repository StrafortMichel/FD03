-- Run db/schema.sql first, on the selected database. Run this seed only once (re-running adds the reports again).

INSERT INTO places (id, name, neighbourhood, latitude, longitude) VALUES
(1, 'Poste Centrale', 'Centre-ville', 3.8667000, 11.5167000),
(2, 'Mvan', 'Mvan', 3.8329000, 11.5231000),
(3, 'Ngoa-Ekelle', 'Ngoa-Ekelle', 3.8625000, 11.5015000),
(4, 'Bastos', 'Bastos', 3.8895000, 11.5115000),
(5, 'Mokolo', 'Mokolo', 3.8717000, 11.5108000),
(6, 'Nsimalen Airport', 'Aéroport', 3.7226000, 11.5533000),
(7, 'Biyem-Assi', 'Biyem-Assi', 3.8395000, 11.4815000),
(8, 'Etoudi', 'Etoudi', 3.9105000, 11.5185000),
(9, 'Mendong', 'Mendong', 3.8270000, 11.4890000),
(10, 'Odza', 'Odza', 3.8095000, 11.5365000)
ON DUPLICATE KEY UPDATE neighbourhood=VALUES(neighbourhood), latitude=VALUES(latitude), longitude=VALUES(longitude);

-- 30 sample records for demonstration and local testing (prices are illustrative seed data).
INSERT INTO fare_reports (origin_id, destination_id, price, ride_type, period, report_date) VALUES
(1,2,500,'place','day',CURDATE()), (1,2,500,'place','day',DATE_SUB(CURDATE(), INTERVAL 2 DAY)), (1,2,550,'place','day',DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(1,2,2500,'course','day',CURDATE()), (1,2,2500,'course','day',DATE_SUB(CURDATE(), INTERVAL 3 DAY)), (1,2,3000,'course','day',DATE_SUB(CURDATE(), INTERVAL 7 DAY)),
(3,4,500,'place','day',CURDATE()), (3,4,500,'place','day',DATE_SUB(CURDATE(), INTERVAL 1 DAY)), (3,4,450,'place','day',DATE_SUB(CURDATE(), INTERVAL 4 DAY)),
(3,4,2500,'course','night',CURDATE()), (3,4,3000,'course','night',DATE_SUB(CURDATE(), INTERVAL 2 DAY)), (3,4,2500,'course','night',DATE_SUB(CURDATE(), INTERVAL 6 DAY)),
(5,6,1500,'place','day',CURDATE()), (5,6,1500,'place','day',DATE_SUB(CURDATE(), INTERVAL 3 DAY)), (5,6,1600,'place','day',DATE_SUB(CURDATE(), INTERVAL 8 DAY)),
(5,6,7000,'course','day',CURDATE()), (5,6,7500,'course','day',DATE_SUB(CURDATE(), INTERVAL 2 DAY)), (5,6,7000,'course','day',DATE_SUB(CURDATE(), INTERVAL 9 DAY)),
(7,8,700,'place','night',CURDATE()), (7,8,750,'place','night',DATE_SUB(CURDATE(), INTERVAL 2 DAY)), (7,8,700,'place','night',DATE_SUB(CURDATE(), INTERVAL 4 DAY)),
(7,8,3500,'course','night',CURDATE()), (7,8,3500,'course','night',DATE_SUB(CURDATE(), INTERVAL 1 DAY)), (7,8,4000,'course','night',DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(9,10,500,'place','day',CURDATE()), (9,10,550,'place','day',DATE_SUB(CURDATE(), INTERVAL 2 DAY)), (9,10,500,'place','day',DATE_SUB(CURDATE(), INTERVAL 6 DAY)),
(9,10,3000,'course','night',CURDATE()), (9,10,3000,'course','night',DATE_SUB(CURDATE(), INTERVAL 3 DAY)), (9,10,3500,'course','night',DATE_SUB(CURDATE(), INTERVAL 7 DAY));
