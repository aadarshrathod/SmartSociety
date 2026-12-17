# SmartSociety Vercel deployment evidence

**17 December 2026 IST · Production recovered and verified.** [Final release](#final-production-release)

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

## Production incident on 17 December 2026

Public checks ran at about 18:00 IST from the Windows terminal against [the custom domain](https://smartsociety.dpdns.org/).

| Check | Observed result |
| --- | --- |
| Public DNS and HTTPS | The hostname resolved to a Vercel address. HTTPS certificate verification passed. Both `/` and `/complaints/tracking` returned HTTP `200`. |
| Health | `GET /api/health` returned HTTP `503`, `Cache-Control: no-store` and the API's generic initialization-failure response. Three timed requests took 5.58, 5.33 and 5.34 seconds. |
| Login route | `POST /api/auth/login` with an empty JSON body returned the same HTTP `503`. The API initialization step blocked the request before credential validation. |
| Vercel access | CLI 69.2.0 authenticated to `internal-align`. Its project list did not include SmartSociety and domain inspection reported an access failure. The account could not access the documented Preview scope either. |
| API source | With the current handler, shared initialization checks the URI and JWT secret, connects to MongoDB, verifies an authenticated database user, then initializes the models. The 503 response matches this guard. The reported log suffix `Error` is generic because the database adapter wraps underlying errors and the handler logs only the resulting error name. [Vercel handler](../server/src/vercel.js) · [MongoDB adapter](../server/src/db.js) |
| Local validation | The Vite production build passed. The default API test invocation could not download its MongoDB binary and stopped before assertions. A rerun with the existing MongoDB 7.0.24 binary used a disposable database and passed all 10 tests. The local Docker daemon and port `5080` were unavailable for the read-only health check. |
| Vercel entry point on loopback | The deployed entry module reproduced the same log text and health `503` after 5.08 seconds against an unreachable loopback database. With an authenticated, disposable database and a database-scoped `readWrite` user, the same handler returned health `200`. Three synthetic accounts signed in, a Resident created a complaint, a Caretaker moved it through `In Progress` to `Resolved`, and the original Resident read it back. Unauthenticated and other-Resident requests returned `401` and `404` respectively. |

### Production diagnostics

The owner authenticated an isolated Vercel CLI session for `aadarsh-7414/smartsociety-vercel-test`. The custom domain stayed on `dpl_54VV3o1nL1n7ZBRnKADYVxnDHRf8`, created at 17:52 IST, with a Node.js 24.x API Function in `iad1`.

| Check | Observed result |
| --- | --- |
| Environment scopes | Vercel listed separate Production and Preview Secret entries for `MONGODB_URI` and `JWT_SECRET`. The failing deployment snapshot included both Production variable names. The staged function confirmed that the JWT signing configuration passed validation and the MongoDB URI parsed. |
| Runtime logs | The failing deployment repeatedly logged `SmartSociety API initialization failed. Error`. Protected Production diagnostics `dpl_TF3PTYQtv9ihUwjQMafdjwQFCNGv` and `dpl_FGhXbG6Qa5RGJ1WkqqUTWPDB3JQb` used `--prod --skip-domain`. They exercised the Production environment without assigning any public aliases. |
| Atlas DNS and TLS | The Production Atlas SRV record resolved to three targets. All three TLS handshakes received `ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR` from the remote peer. The MongoDB driver classified the failure as `MongoNetworkError` and reached `MongoServerSelectionError` after the configured timeout. The connection failed before MongoDB credential validation. |
| Database selection | The URI omitted an explicit database, so the driver selected its default `test` database with `admin` as the authentication source. The intended Production database and its existing records must be identified in Atlas before changing the URI. |
| Preview and protection | The existing protected Preview `dpl_HTBGmPzGgPb7P366oaP6KEjMj4wf` still returned health `200` and MongoDB `connected`. The CLI-created diagnostic bypass key was revoked and its removal verified. |

Atlas CLI matched the live URI to `Cluster0` in the Atlas project `Smart` using its SRV hostname fingerprint. The M0 cluster was running in AWS Mumbai. Its only IP Access List entry was the operator workstation's `/32`. The Vercel Hobby Function's dynamic outbound IP was outside that entry, and Atlas rejected the TLS handshakes before database authentication. The staged probes verified the failure without writing to MongoDB. [Atlas connection troubleshooting](https://www.mongodb.com/docs/atlas/troubleshoot-connection/) · [Atlas IP Access List](https://www.mongodb.com/docs/atlas/security/ip-access-list/) · [Vercel Static IPs](https://vercel.com/docs/connectivity/static-ips)

### Production recovery and live verification

The owner approved public IPv4 connectivity for the Production Atlas project. The access list now includes `0.0.0.0/0` and the original workstation `/32`. TLS and database authentication are required. The original Atlas administrator was preserved. The Production app authenticates with a separate user scoped to `Cluster0` and `readWrite` on `smartsociety`. A direct connection verified that role and confirmed a read against another database was denied. [Atlas and Vercel network integration](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)

A short-lived read-only Atlas user confirmed that the cluster contained no application databases before recovery. The new Production URI explicitly selects `smartsociety`, with authentication against `admin`. The existing application seeder provisioned three synthetic users and two sample complaints in the fresh database. Vercel stored the new URI in the Production-only `MONGODB_URI` Secret, and the Production JWT signing key and separate Preview variables were preserved. The temporary reader and local encrypted runtime URI were removed after verification.

| Check | Observed result |
| --- | --- |
| Release and alias | `dpl_CR2R372PuspC6wQDnAHXSrPtubgU` was created at 18:28:51 IST. The protected staged URL returned health `200` with MongoDB connected. Vercel CLI promoted the same release and confirmed that [the custom domain](https://smartsociety.dpdns.org/) points to it. The Node.js 24.x Function runs in `iad1`. |
| Source | The release used 24 tracked application files from `c04829b39574c581d67f4ab530d7633257e96f09`. The SHA-256 of the file hash manifest was `e95f9422a73bac218880df78edcc2f17a5fdc990073f463da8ebe2e17cf53194`. |
| HTTPS and health | The home page, nested frontend route and [API health](https://smartsociety.dpdns.org/api/health) returned `200` at 18:31 IST. Health reported `ok: true` and `database: connected`. Vercel request ID `bom1::iad1::mntwd-1797512495839-2d0f33d90ccf`. |
| Sign-in and authorization | Two Residents and the Caretaker received `200` from sign-in and returned the expected roles from `/api/auth/me`. An unauthenticated complaint request returned `401`. The other Resident received `404` for the smoke complaint, and the owner Resident's attempt to change its status returned `403`. |
| Complaint workflow and persistence | The Resident created synthetic complaint `6b23dd38d0b4382a1c2bce66` with `201` and `Pending`. The Caretaker moved it to `In Progress` and then `Resolved`. A fresh Resident sign-in read back the same ID as `Resolved`. A separate new Atlas connection confirmed it persisted. The synthetic record remains in Production as evidence. |
| Runtime logs | Vercel reported zero error or fatal runtime entries for the promoted deployment from 18:31:00 through 18:33:06 IST, covering the live smoke test. |
| Preview and Docker | Protected Preview still returned health `200` with MongoDB connected. Its unauthenticated health request redirected to Vercel Authentication after the temporary verification bypass was revoked. Docker resources and existing database records were preserved. |

The synthetic accounts are `resident-101`, `resident-203` and `caretaker-1`. Their passwords are in the Git-ignored `.secrets/smartsociety-production-demo.dpapi` file, encrypted for the current Windows user. The deployment record contains only account IDs and sanitized results.

### Final Production release

After Atlas connectivity was restored, the first health request after an idle interval could still return an immediate `503`, followed by `200` on the next request. Mongoose treats an old heartbeat as a disconnected state when a function resumes. The readiness route had used that state to decide whether to ping MongoDB. It now uses the result of a bounded MongoDB ping whenever the driver has a database handle. A failed ping still returns an uncached `503`. [Health route](../server/src/app.js) · [Regression test](../server/test/complaints.test.js)

| Check | Observed result |
| --- | --- |
| Patched release | `dpl_GzhG35a8bK2gSEepfhHQdbNixse7`, created at 18:37:10 IST, is assigned to [the public domain](https://smartsociety.dpdns.org/). The 24-file upload used `c04829b39574c581d67f4ab530d7633257e96f09` plus the workspace change to the health route. File manifest SHA-256 `ba338e32f300be3c318caab2e815eac3c5e314759c184b458ae4eb7b81256020`. The release uses Node.js 24.x in `iad1`. |
| Local regression | The same stale state and successful ping returned `503` in the previous code and `200` with the patch. All 11 API tests passed with disposable MongoDB 7.0.24, and the client production build passed. |
| Health after idle | The protected staged release returned `200` with MongoDB connected after 26 seconds of idle time. After promotion, two consecutive 26-second idle intervals ended with [public health](https://smartsociety.dpdns.org/api/health) returning `200` and `database: connected`. The checks completed at 18:42:58 and 18:43:24 IST. |
| Live workflow | From 18:42:20 to 18:42:31 IST, the home and nested routes returned `200`. Two Residents and the Caretaker signed in successfully. The Resident created complaint `6b23dfba13da81275996adc3` with `201`, the Caretaker moved it through `In Progress` to `Resolved`, and a fresh Resident sign-in read it back as `Resolved`. The API returned `401` without a token and `404` for the other Resident. |
| Data and Preview | The prior synthetic complaint `6b23dd38d0b4382a1c2bce66` was read as `Resolved` on the final release. Both verification complaints remain in the Production database. Protected Preview still returned `200` with MongoDB connected. After revoking the temporary patch-verification bypass, an unauthenticated Preview request returned `302` to Vercel Authentication. |
| Runtime logs | Zero error or fatal entries were returned for the final deployment from 18:42:00 through 18:43:46 IST, covering the workflow and both idle checks. |
