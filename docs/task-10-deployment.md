# Task 10 — Free online deployment

The application is configured for Vercel through `vercel.json`. Static files are in `public/`, and `api/index.js` exposes the Node.js handler as a Vercel function. The backend reads the hosted MySQL connection settings from environment variables.

Deployment checklist:

1. Create a MySQL 8.0.16+ database on a provider that accepts external connections.
2. Run `db/schema.sql`, then `db/seed.sql`.
3. Push the public GitHub repository and import it into Vercel.
4. Set `DATABASE_URL` (and `DB_SSL=true` when required) in Vercel Environment Variables for Production and Preview.
5. Deploy and verify the public page, `/api/places`, a fare estimate and a report submission.

A live deployment cannot be verified until the owner supplies a real hosted MySQL database and configures Vercel. The ZIP therefore contains deployment-ready source and instructions, not a fabricated live URL.
