# SmartSociety Vercel test deployment

**16 December 2026 IST · Local candidate prepared. Cloud verification pending.**

## Release record

| Item | Status |
| --- | --- |
| Source | `aadarshrathod/SmartSociety`, branch `main`. Local HEAD and remote `main` both pointed to `a0653ca3e6cbfeb1a5015c230d5f3a3340d2ba80` at inspection. The candidate includes the existing uncommitted JWT and UI changes plus the Vercel configuration. |
| Release commit | Pending explicit approval to commit or push. The baseline commit alone does not contain the candidate. |
| Vercel access | The workstation CLI currently lists a scope with no SmartSociety project. The browser dashboard required sign-in. Owner sign-in is in progress. |
| Deployment ID and URLs | Pending. Once ready, record the immutable Preview URL, `/complaints/tracking`, and `/api/health` on the same `vercel.app` host. |
| Rollback target | No verified SmartSociety Preview deployment is available as a target. Record the first successful immutable Preview ID and URL as the recovery target for subsequent tests. If the first candidate fails, withdraw its test link and correct or redeploy the candidate. Vercel Instant Rollback applies to Production deployments. [Vercel rollback](https://vercel.com/docs/cli/rollback) |

## Build and runtime settings

The Vercel project root is the repository root. Use the Vite preset and Node.js `24.x`. The root contains the Vercel configuration, the static frontend and the Node.js Function entry point. This keeps frontend and API on the same origin and allows the existing browser requests to use `/api/*`. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [Configure a Build](https://vercel.com/docs/builds/configure-a-build) · [Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js) · [Supported Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

| Setting | Value |
| --- | --- |
| Install command | `npm ci --prefix client && npm ci --omit=dev --prefix server` |
| Build command | `npm run build --prefix client` |
| Static output | `client/dist` |
| SPA fallback | `/index.html` serves direct nested browser paths. The `/api` and `/assets` namespaces are excluded. `/complaints/tracking` exercises the existing SPA shell on a nested path. |
| API runtime | The catch-all Node.js Function uses the existing Express app and shares an initialized Mongoose connection across requests in the same runtime instance. It returns an uncached `503` when initialization fails. |
| Deployment target | Protected Preview for authorized testers. Use the generated `vercel.app` URL. [Vercel Deployment Protection](https://vercel.com/docs/deployment-protection) |

## Owner setup

1. Sign in under the approved Vercel owner or team scope. Link or create a dedicated **test** project within the available free allowance. A CLI Preview from an allowlisted copy of the working source can be deployed before any Git commit or push. Record the source state and its deployable file digest when uploading an uncommitted snapshot. [Deploy from Vercel CLI](https://vercel.com/docs/projects/deploy-from-cli)
2. Use a durable external MongoDB test database such as `smartsociety_vercel_test` on an approved MongoDB Atlas Free cluster. Scope the app user to `readWrite` on the test database. Configure the database network access for the Vercel Functions and the one-time provisioner. Keep the local Compose URI and volume out of this workflow. [Atlas Free cluster](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) · [Vercel and Atlas](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)
3. In the test project's Vercel settings, the owner enters `MONGODB_URI` and a freshly generated `JWT_SECRET` of at least 32 bytes as **Sensitive**, with **Preview** scope. Use the test project’s Preview-wide scope for a source-only CLI deployment, or the intended test branch if using an approved branch deployment. Leave Production and Development unselected. Use a MongoDB URI with the test database name and network access configured before deploying. These values belong to the API environment. Keep credentials out of all `VITE_*` variables, CLI arguments, repository files, browser bundles and logs. [Vercel environment scopes](https://vercel.com/docs/environment-variables) · [Sensitive variables](https://vercel.com/docs/environment-variables/sensitive-environment-variables)
4. Provision the existing synthetic Resident and Caretaker accounts through `server/src/provision-demo.js` from an owner-authorized machine. Supply the test URI via a private process environment and the three fresh demo passwords as JSON on stdin from an owner-protected file outside the repo. The JSON keys are `resident-101`, `resident-203`, and `caretaker-1`. Verify the target database before provisioning and expose credential values only through the owner's private channel.

## Verification

| Check | Local result | Vercel Preview result |
| --- | --- | --- |
| Static build | Passed on Node `24.18.1`. Vite `7.3.8` generated `client/dist/index.html` and hashed assets. Scanned the bundle for secret variable names, MongoDB URI schemes and private key markers. No matches. | Cloud build and build logs pending. |
| API suite | 10 of 10 passed using the existing MongoDB `7.0.24` binary and an isolated test database. The default run could not download its MongoDB binary and did not reach assertions. | Preview health and server logs pending. |
| Home and direct nested reload | Passed in local Chrome with the static production build and SPA rewrite. `/complaints/tracking` loaded directly and after reload. | HTTP, JavaScript assets and reload on the generated host pending. |
| Mobile primary flow | Passed in local Chrome at `390 × 844`. Resident submitted, Caretaker resolved, Resident saw the update after a reload. Zero browser errors. | Repeat using the Preview URL and the synthetic cloud accounts. |
| API persistence and logs | Using isolated, authenticated local MongoDB, the API returned the same complaint ID and `Resolved` status after replacing the API process. The missing-URI case returned an uncached `503`. Zero unexpected server log entries. | Verify health reports `connected`, then read the same complaint after a fresh sign-in or Preview redeploy against the same external database. Inspect build and runtime logs by deployment ID. [Vercel build logs](https://vercel.com/docs/deployments/logs) · [Vercel runtime logs](https://vercel.com/docs/cli/logs) |

After the owner scope and Preview variables are ready, deploy the candidate, record the deployment ID and URLs, and complete each Preview check. The protected test limits access while the existing sign-in rate limiter remains per Function instance. The historic VPS and custom-domain plan is documented separately in [the Module 20 plan](../deployment.md).
