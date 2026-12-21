# Finora

Finora records personal income and expenses in US dollars and Cambodian riel. Each account has its own history, totals and sessions. Use sample data only. This MVP has no backup system.

## Open the app on this Windows PC

If the server is already running, open [Finora](http://localhost:5173) and choose **Sign up**. Create an account with a sample email and a unique password of 8–128 characters. Then sign in. No email is sent.

To restart from PowerShell in the project folder, run the following command and keep the terminal open.

```powershell
npm.cmd run local
```

This starts PostgreSQL on 127.0.0.1 port 55432, generates Prisma Client, applies pending local migrations and starts Express on port 3001 and Vite on port 5173. Wait for both servers. Use exactly `http://localhost:5173` so the browser origin matches the API. Stop the process with Ctrl+C before launching another copy. [Health check](http://localhost:5173/api/health) should show `{"status":"ok"}`.

### Fresh checkout on Windows x64

Use Node.js 24 or 26 and npm. Run `npm.cmd ci` once, then `npm.cmd run local`. The launcher creates random credentials in `backend/.env` and stores the database in `.local/data`. Both are ignored by Git. Keep them together and private. The Windows shortcut is for a local development machine only. It uses the PostgreSQL binaries provided by the optional Windows package.

### Existing PostgreSQL or Neon development database

1. Run `npm ci` in the repository root. Use a fresh development database.
2. Copy `.env.example` to `backend/.env` in a fresh checkout. Preserve any existing local settings. Set `DATABASE_URL` for runtime queries, `DIRECT_URL` for migrations, and a random `SESSION_SECRET` of at least 32 characters. Generate one locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
3. Run `npm run generate`, `npm run migrate`, then `npm run dev`. This path runs the web app and API against your configured database. The `local` shortcut is reserved for the bundled Windows database.

## Using Finora

- **Dashboard** shows each currency's balance, income, expenses and spending today, plus five recent transactions. The day changes at midnight in Phnom Penh. All-time totals include every entry, even future dates.
- **Add income** and **Add expense** accept a positive amount with up to two decimal places, a currency, a source or category, a date and an optional note.
- **History** filters by type, currency and inclusive dates. Open a row to edit or delete it. Deletion asks for confirmation and is permanent.
- The sign-out icon beside the account name invalidates the current session. Sessions expire after seven days. There is no password recovery in this release.

## Checks

Run from a second terminal while the development database and app are running. Use only a test database. The API and browser suites create unique sample accounts and remove them afterward.

| Command | Coverage |
| --- | --- |
| `npm test` | Vitest and Supertest for validation, authorization, account isolation, dates, decimals and cookie settings |
| `npm run e2e` | Playwright in desktop and phone layouts with installed Chrome. Set `PLAYWRIGHT_CHANNEL=msedge` for Edge. |
| `npm run lint` | Frontend source checks |
| `npm run build` | Generate Prisma Client, compile Express, type-check and bundle the frontend |
| `npm audit` | Check the locked dependency tree |

For manual inspection, import the [Postman collection](docs/Finora.postman_collection.json) and run requests in order with the cookie jar enabled. It creates a random sample account and deletes its example expense. The sample account remains in the development database. Run the same checks from a terminal with `npx --yes newman@6.2.3 run docs/Finora.postman_collection.json --bail`.

## Repository map

- `frontend/src` contains React Router screens, components, Tailwind styling and the shared API client.
- `backend/src` contains the Express application, routes, middleware, controllers, services, Zod schemas and Prisma client setup.
- `backend/prisma` contains the schema and migration. Amounts use PostgreSQL decimal(18,2) and travel as strings. Each currency is summed independently. All transaction operations use the user ID from a persistent server session.
- `backend/tests` and `e2e` hold the automated suites. [Release instructions](docs/Deployment.md) and [tester tasks](docs/Testing.md) cover the remaining hosted steps.

The current build is local. No cloud projects, remote repository or tester invitations are required to run it.
