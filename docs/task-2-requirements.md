# Task 2 — Project requirements

| ID | Requirement | Type | Priority |
|---|---|---|---|
| R1 | The system shall display the list of available origin places from the API. | Functional | High |
| R2 | The system shall display the list of available destination places from the API. | Functional | High |
| R3 | The user shall select a shared-seat (`place`) or private (`course`) ride. | Functional | High |
| R4 | The user shall select day or night as the trip period. | Functional | High |
| R5 | The system shall calculate a recommended fare for the selected route and trip details. | Functional | High |
| R6 | The system shall use the median of matching reports when at least three reports exist in the last 90 days. | Functional | High |
| R7 | The system shall use the specified distance-based fallback formula when fewer than three matching reports exist and identify the result as an estimation. | Functional | High |
| R8 | A user shall be able to submit the price actually paid for a route. | Functional | High |
| R9 | The system shall reject a reported price below 100 FCFA or above 10,000 FCFA. | Functional | High |
| R10 | The system shall reject a report when origin and destination are the same. | Functional | High |
| R11 | The result shall show the recommended price, number of reports, route and whether it is an estimation. | Functional | Medium |
| R12 | The interface shall work on mobile phones, tablets and desktop screens. | Non-functional | High |
| R13 | The application shall display loading feedback and understandable error messages. | Non-functional | Medium |
| R14 | Database credentials shall be stored in environment variables and excluded from Git. | Non-functional / Security | High |
