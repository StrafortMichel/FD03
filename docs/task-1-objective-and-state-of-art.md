# Task 1 — Global objective and state of the art

## Global objective

The global objective of TaxiP Yaoundé is to develop a mobile-friendly web platform that helps passengers estimate a reasonable taxi fare between two locations in Yaoundé before negotiating with a driver. The platform collects prices actually paid and reported by users, then recommends the median price for reports matching the same origin, destination, ride type and period during the last 90 days. When fewer than three matching reports are available, it calculates a distance-based estimation using the examination's formula and clearly labels the result as an estimation. TaxiP aims to reduce uncertainty, excessive fare negotiation and the risk of overpaying, especially for students, visitors, newcomers and residents who do not know the usual fare for a route.

## State of the art — existing solutions

Existing digital transport solutions already provide some fare information in Yaoundé:

- **Yango:** its official Yaoundé tariff page publishes service-class pricing information, including a minimum fare and per-kilometre/per-minute rates. Its support page also explains that a user can see a ride price in the application before confirming a ride. This is useful for app-booked rides, but it is not the same as a community median for a traditional shared-seat taxi route. Sources: [Yango Yaoundé tariff](https://yango.com/en_cm/yaounde/tariff/econom/) and [Yango support](https://yango.com/en_cm/support/taxi-all-app-yango/popular-question/about/).
- **Taxi-Yaoundé.com:** a 2026 municipal order refers to a digital taxi platform called Taxi-Yaoundé.com used for registering taxi owners and drivers. The cited order describes registration and traceability, rather than a passenger-facing community fare recommendation. Source: [Municipal order, article 2](https://www.effortcamerounais.com/wp-content/uploads/2026/06/CUY-ARRET-TAXI.pdf#page=2).

## Gap and TaxiP contribution

TaxiP is not designed to book a driver or replace ride-hailing applications. Its specific contribution is to provide an independent reference for traditional shared and private taxi trips using reports from passengers. It groups reports by route, ride type and day/night period, uses the median to reduce the influence of unusually high or low reports, and provides a transparent fallback estimate when the database contains fewer than three reports. The result is a simple decision-support tool for passengers before they negotiate a fare.
