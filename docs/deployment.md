# SmartSociety Vercel test deployment

**16 December 2026 IST · Protected Vercel Preview deployed and verified.**

## Release record

| Item | Status |
| --- | --- |
| Source | `aadarshrathod/SmartSociety`, branch `main`. The initial HEAD was `a0653ca3e6cbfeb1a5015c230d5f3a3340d2ba80`. Existing work reached local and remote `main` as `04dda97e71a916284d48d0ec7ce4d3aad2738a6c` during the deployment work. |
| Release commit | `db2c660be1b446f2973d79a816dd411debbb8cbf` records the verified routing and Express entry files. The CLI uploaded a matching working-tree snapshot before this commit. It contained 24 allowlisted source files. SHA-256 of the sorted file-hash manifest is `d513692294e9c3d6d735b4e0d7f5edcb6f2c2e9540c75a204011deff7f650896`. |
| Vercel project | `aadarsh-7414/smartsociety-vercel-test`, with Standard Vercel Authentication verified. |
| First-deploy bootstrap | Vercel reserved the first deployment for Production. The owner approved a static placeholder with `--prod --skip-domain` and no secrets. Deployment `dpl_7yCwZwSAihn2jux8ggtVPtfp8pAW` was Ready with no production URL assigned. SmartSociety itself targets protected Preview. [Vercel staged deployments](https://vercel.com/changelog/stage-and-manually-promote-deployments-to-production) |
| Deployment ID and URLs | `dpl_HTBGmPzGgPb7P366oaP6KEjMj4wf`, Ready. [Preview home](https://smartsociety-vercel-test-m2z80xhs6-aadarsh-7414.vercel.app/) · [Nested path](https://smartsociety-vercel-test-m2z80xhs6-aadarsh-7414.vercel.app/complaints/tracking) · [API health](https://smartsociety-vercel-test-m2z80xhs6-aadarsh-7414.vercel.app/api/health) |
| Rollback target | `dpl_2cZ7wtrGU4stKVCrtqT3TdW4Pg2V` is the earlier verified app release. Reopen its immutable protected URL or redeploy the recorded source with the same Preview database. Switching app deployments preserves records in Atlas. [Verified rollback Preview](https://smartsociety-vercel-test-gn4w70bdh-aadarsh-7414.vercel.app/) · [Vercel rollback](https://vercel.com/docs/cli/rollback) |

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

The owner authorized `smartsociety-test-atlas`, a separate Atlas cluster on the $0 Free plan in `iad1`. The Vercel integration stored `MONGODB_URI` as a Secret in Preview only. A fresh `JWT_SECRET` was stored the same way. The one-time protected provisioning build `dpl_DKwusMZCPk9VNPrbR8cPhsKEJB67` seeded synthetic accounts against authenticated Atlas. The temporary seeding variable was removed before the app redeployment. The CLI-created empty scratch project and the temporary browser automation key were removed with owner approval. Standard Vercel Authentication remains enabled.

1. Sign in under the approved Vercel owner or team scope. Link or create a dedicated **test** project within the available free allowance. A CLI Preview from an allowlisted copy of the working source can be deployed before any Git commit or push. Record the source state and its deployable file digest when uploading an uncommitted snapshot. [Deploy from Vercel CLI](https://vercel.com/docs/projects/deploy-from-cli)
2. Use a durable external MongoDB test database such as `smartsociety_vercel_test` on an approved MongoDB Atlas Free cluster. Scope the app user to `readWrite` on the test database. Configure the database network access for the Vercel Functions and the one-time provisioner. Keep the local Compose URI and volume out of this workflow. [Atlas Free cluster](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) · [Vercel and Atlas](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)
3. In the test project's Vercel settings, the owner enters `MONGODB_URI` and a freshly generated `JWT_SECRET` of at least 32 bytes as **Sensitive**, with **Preview** scope. Use the test project’s Preview-wide scope for a source-only CLI deployment, or the intended test branch if using an approved branch deployment. Leave Production and Development unselected. Use a MongoDB URI with the test database name and network access configured before deploying. These values belong to the API environment. Keep credentials out of all `VITE_*` variables, CLI arguments, repository files, browser bundles and logs. [Vercel environment scopes](https://vercel.com/docs/environment-variables) · [Sensitive variables](https://vercel.com/docs/environment-variables/sensitive-environment-variables)
4. Provision the synthetic Resident and Caretaker accounts through `server/src/provision-demo.js`. Supply the test URI via a private process environment and the three fresh demo passwords as JSON on stdin from an owner-protected file outside the repo. The JSON keys are `resident-101`, `resident-203`, and `caretaker-1`. The deployed cluster already contains these accounts with privately stored test credentials.

## Verification

| Check | Local result | Vercel Preview result |
| --- | --- | --- |
| Static build | Passed on Node `24.18.1`. Vite `7.3.8` generated `client/dist/index.html` and hashed assets. The bundle scan found no secret variable names, MongoDB URI schemes or private key markers. | Both app releases built successfully. Served JavaScript contained none of the synthetic passwords or checked server-only configuration markers. |
| Vercel packaging | Vercel CLI `69.2.0` built locally on Linux. Verified the Node.js `24.x` Express Function and generated rewrites for nested SPA paths, login and complaint status updates. | Hosted Vite frontend and same-origin Express API both responded. The test project uses the Vite preset and Node.js `24.x`. |
| API suite | 10 of 10 passed with the existing MongoDB `7.0.24` binary and an isolated test database. The initial default run stopped before assertions because it could not download MongoDB. | `/api/health` returned `200` with MongoDB `connected`. |
| Home and direct nested reload | Passed in local Chrome with the static production build and SPA rewrite. | Actual protected `vercel.app` home and `/complaints/tracking` returned `200`. A direct load and reload both displayed the sign-in view. |
| Mobile primary flow | Passed in local Chrome at `390 × 844`. | At `390 × 844` in Chrome mobile emulation, the Resident submitted a complaint, the Caretaker resolved it, and the Resident read back `Resolved` after reload. Zero browser console or same-origin HTTP errors in the smoke test. |
| API persistence and logs | A read against isolated, authenticated MongoDB returned the same complaint after replacing the API process. A missing URI returned an uncached `503`. | A fresh API sign-in on both app deployments returned the same synthetic complaint `6b22907751b6eab183d87a7a` as `Resolved`. The second deployment was built after the complaint was saved. Reviewed both cloud build logs and queried runtime error logs by deployment ID. Zero error-level runtime entries in the smoke window. [Vercel build logs](https://vercel.com/docs/deployments/logs) · [Vercel runtime logs](https://vercel.com/docs/cli/logs) |

## Pending

This Preview uses synthetic data and Vercel Authentication. Physical handset verification and production operations such as backups, monitoring, and durable shared sign-in rate limiting remain pending. The historic VPS and custom-domain plan is documented in [the Module 20 plan](../deployment.md).

The existing local Compose app and MongoDB remained healthy. Read-only verification returned HTTP `200` for the local home and a connected database from `/api/health`. Cloud testing uses a separate database.
