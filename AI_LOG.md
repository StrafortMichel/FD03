# AI_LOG — AI assistance disclosure

This file records the use of AI assistance for the examination deliverable. The student must review, understand, test and take responsibility for every submitted file and should update this log with the exact prompts and edits made during their own work.

## Assistance used during initial project preparation

- Prompt summary: Read the supplied CS 3203 examination pages and help plan a working TaxiP Yaoundé MVP while preserving the task numbering visible in the paper.
- Prompt summary: Generate a Node.js/MySQL implementation with the three required endpoints (`GET /api/places`, `GET /api/estimate`, `POST /api/reports`), a responsive HTML/CSS/JavaScript frontend, MySQL schema and seed data, tests, README and Vercel deployment configuration.
- AI-generated starting files include the initial project structure, documentation drafts, UI markup/styles, API handler and automated tests.

## Student review and modification log

Fill this section with your own work before submission. For each change, record the date, file, what you changed, why you changed it and how you tested it. Do not claim a manual change or test that you did not perform.

| Date | File(s) | Student changes / review | Test performed |
|---|---|---|---|
| To be completed | To be completed | Review all business rules and code; adapt the interface and documentation as needed. | Run `npm test`; test with your configured MySQL database. |

## Important

AI-generated code is a starting point, not proof that a live deployment or remote database works. The student must understand the median/fallback logic, configure their own database, create their own Git commits and pull request, deploy the project and verify the live URL.


## Review and corrections (7 December 2026, Claude)

The package was reviewed and tested against a real database. Fixes are listed in `docs/test-report.md`: missing `dotenv` dependency, schema error (`ON UPDATE CASCADE` with CHECK), hard-coded database name, `.env.local` support, price range in the result card, crash on malformed URL, `/api/health`, automatic refresh after any report, and new real-database tests.
