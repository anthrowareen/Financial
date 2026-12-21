# Finora release guide

This is a future release procedure. The working installation uses local PostgreSQL. No GitHub remote, Neon database, Vercel site or tester access has been provisioned. The hosted routing and cookie flow still need verification.

## 1. Check eligibility and prepare a private repository

Review [Vercel's terms](https://vercel.com/legal/terms) and [Hobby limits](https://vercel.com/docs/plans/hobby) immediately before release. Hobby is for personal or non-commercial use. The plan currently lists one million included function invocations, with additional compute and transfer limits. [Neon Free](https://neon.com/pricing) currently lists 100 CU-hours per project per month, 1 GB storage and 5 GB egress per project. Check the current allowances in both accounts. Keep the free plans and the provider domain. Stop if a paid upgrade is required.

1. Run the checks in the [README](../README.md) against development data. Run `git status` and confirm that `git ls-files backend/.env .local` prints nothing. Keep credentials out of commits, logs and screenshots.
2. When ready to publish the code privately, create an empty private GitHub repository called Finora. Add its URL with `git remote add origin YOUR_PRIVATE_REPOSITORY_URL` and push with `git push -u origin main`. Check `git remote -v` first if a remote may already exist.
3. Use dedicated development and production Neon projects. In each, choose a nearby region and copy both connection strings securely. Use the pooled host for application queries and the direct host for Prisma migrations. Retain TLS, use certificate verification and keep the provider's required connection options. See the [Prisma and Neon connection guide](https://www.prisma.io/docs/orm/overview/databases/neon).

## 2. Migrate production once per release

Test the migration on the development project first. In a separate, trusted checkout with no local `backend/.env`, supply the production direct connection as `DIRECT_URL` to the migration process using your secret manager. Confirm the target host and database. From the root, run the following commands.

```sh
npm ci --include=dev
npm run generate
npm run migrate
```

Confirm Prisma reports that the initial migration was applied or no migration is pending. Remove the production connection from the shell environment afterward. The web service never invokes migrations. Do not run the development test suites against production.

## 3. Configure a single Vercel project

Import the private GitHub repository into Vercel with the repository root as the project directory. Select the Other preset and a supported Node.js 24 runtime. The checked-in `vercel.json` provides the install and build commands and serves `frontend/dist`. The root build generates Prisma Client and compiles Express into `backend/dist`. The function entry in `api/index.mjs` exports the compiled app. [Vercel rewrites](https://vercel.com/docs/routing/rewrites) send API paths to this function and app navigation paths to the React entry. See [Vercel's Express guide](https://vercel.com/docs/frameworks/backend/express).

Set these values in Vercel's **Production** environment. Keep preview deployments isolated from production data.

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Pooled production Neon connection string |
| `SESSION_SECRET` | A fresh random 32-byte secret encoded as 64 hex characters, distinct from development |
| `NODE_ENV` | `production` |
| `APP_ORIGIN` | Exact HTTPS production origin, such as `https://your-project.vercel.app`, with no path or trailing slash |

Use the assigned production domain. If Vercel allocates a different domain, update `APP_ORIGIN` and redeploy. Keep `DIRECT_URL` in the migration environment. Never use a `VITE_` prefix for any credential. Deploy only after all production values are configured. If dependency installation prompts for script approval, review the requested scripts before allowing them.

## 4. Verify before inviting testers

- Open `/api/health` on the production origin. Expect JSON with status `ok`. An anonymous visit to `/api/auth/me` should return HTTP 401. If the API responds with HTML or a route error, inspect the rewrite and function build log.
- Use the [sample tester tasks](Testing.md) on desktop and mobile. Reload `/history` directly, verify that the signed-in user persists and confirm the secure `__Host-finora` cookie has HttpOnly, Secure, SameSite=Lax and path `/`. Check that logout invalidates it. Never share cookie values.
- Check the production JavaScript bundle for accidentally exposed credentials. Verify cross-account isolation with two fresh test accounts. Do not invite anyone if these checks fail.
- Registration is open to anyone who can reach the app. A private GitHub repository does not restrict the website. If access must be limited to invited testers, verify suitable deployment access controls are available on the free plan before sharing a URL. Keep the service local if the required access controls are unavailable.
- Watch function and database usage during the trial. The login throttle is per server process and resets when the process restarts. Cold starts may delay the first request. There is no application backup or recovery service.
- After a successful smoke test, start with 2–5 trusted testers. Collect feedback and address correctness and usability issues before expanding.
