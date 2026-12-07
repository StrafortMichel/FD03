# Task 8 — Front-end / back-end integration

`public/js/app.js` calls the backend using `fetch()` without a page reload. It loads the locations when the page starts, sends the selected trip parameters to the estimate endpoint, and posts fare reports as JSON. The interface disables buttons and displays loading labels during requests, presents readable API errors, displays successful report confirmation, and refreshes the current recommendation automatically when a submitted report matches the displayed route, ride type and period.
