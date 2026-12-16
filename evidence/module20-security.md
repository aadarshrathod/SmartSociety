# SmartSociety Module 20 security verification

16 December 2026 (IST). Local deployment preparation for the complaint MVP, using synthetic accounts and isolated test data. The existing Docker stack was migrated in place and remained bound to Windows loopback. All changes are in the local worktree.

## Dependency remediation

The [Module 19 evidence](day3-compose.md) recorded four critical npm entries. `npm audit --prefix server --json` reproduced all four before the upgrade. The underlying driver advisories were [GHSA-qmhq-mh7j-xr7c](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c), [GHSA-77w5-j825-v4qm](https://github.com/advisories/GHSA-77w5-j825-v4qm), and [GHSA-c5cf-gf4q-92vj](https://github.com/advisories/GHSA-c5cf-gf4q-92vj). The audit propagated the driver findings through its parent packages.

| Critical audit entry | Previous lockfile | Patched lockfile |
| --- | --- | --- |
| `mongodb` | `6.22.0`, `6.20.0` | `7.10.0` via the test runtime, `7.9.1` via Mongoose |
| `mongoose` | `8.24.13` | `9.13.6` |
| `mongodb-memory-server` | `10.4.3` | `12.0.0`, development dependency |
| `mongodb-memory-server-core` | `10.4.3` | `12.0.0`, transitive development dependency |

Registry metadata confirmed Node `>=20.19.0` for the two targeted parent upgrades. The complaint status update uses `returnDocument: 'after'` with Mongoose 9. The host suite ran on Node `24.18.1` and the Docker runtime used Node `24.24.0`. [Mongoose 9 migration guide](https://mongoosejs.com/docs/migrating_to_9.html)

```powershell
npm view mongoose@9.13.6 version engines dependencies.mongodb
npm view mongodb-memory-server@12.0.0 version engines dependencies.mongodb-memory-server-core
npm view mongodb-memory-server-core@12.0.0 dependencies.mongodb
$env:MONGOMS_DISABLE_POSTINSTALL = '1'
npm install --prefix server mongoose@^9.13.6 bcrypt@^6.0.0 jsonwebtoken@^9.0.3 express-rate-limit@^8.2.1 --no-audit --no-fund
npm install --prefix server --save-dev mongodb-memory-server@^12.0.0 --no-audit --no-fund
npm uninstall --prefix server cors --no-audit --no-fund
npm ls --prefix server mongoose mongodb-memory-server mongodb bcrypt jsonwebtoken express-rate-limit
npm audit --prefix server
npm audit --prefix server --omit=dev
npm audit --prefix client
npm run build --prefix client
```

The targeted installs changed the backend manifest and lockfile. Both backend audits and the frontend audit reported **0 vulnerabilities**. Vite `7.3.8` built successfully. Docker's `npm ci --omit=dev` also audited clean. The host and Linux container both loaded the bcrypt native binding from the package's prebuilt binaries. The newer npm versions warned about unapproved package lifecycle scripts during installation. The explicitly selected packages worked in testing while npm audit remediation was performed with targeted installs.

## Authentication and data access

- `POST /api/auth/login` checks the stored bcrypt hash at cost 12 and issues a 30-minute HS256 bearer JWT. The server validates signature, issuer, audience and expiry. Failed sign-ins are limited to 10 per IP per 15 minutes in the current process.
- `GET /api/auth/me` and complaint routes load the current account from MongoDB. Residents file under their own account and can read only complaints they own in their society. Caretakers can read and update only their society's complaints. The server derives ownership, room, and status update fields from trusted data. An out-of-scope complaint ID returns `404`.
- The frontend uses the password sign-in form, `/api/auth/me`, and same-tab browser session storage to keep sign-in across reloads. Sign-out removes the browser token. The previous role/account selector, `/api/demo/users`, and `x-demo-user-id` access were removed.
- Compose starts `mongod --auth` against the existing named volume. First-user setup runs through the container's loopback interface, so it also works when an older initialized volume already contains complaints. The provisioning account has `userAdminAnyDatabase`. The runtime uses the separate `smartsociety-app` account with `readWrite` on `smartsociety` only. Its password and the JWT key are mounted as files. The provisioning password and synthetic login passwords stay on the Windows host. [MongoDB localhost exception](https://www.mongodb.com/docs/v8.0/core/localhost-exception/) · [MongoDB built-in roles](https://www.mongodb.com/docs/manual/reference/built-in-roles/?deployment-type=self) · [Docker Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/)
- Production startup requires a configured, authenticated MongoDB connection and a signing secret. The server checks the connection's authenticated user before listening. Temporary MongoDB is available only with explicit development settings and is absent from the production image. [MongoDB `connectionStatus`](https://www.mongodb.com/docs/v8.0/reference/command/connectionStatus/)

## Local setup and repeat starts

In PowerShell 7 with Docker Desktop running, use the following commands from the repository root. On first run the script generates credentials under `%LOCALAPPDATA%\SmartSociety\smartsociety-local`. It builds the app, stops the existing app briefly, starts MongoDB with authentication on the same volume, provisions the scoped database user, installs the synthetic accounts with their original IDs, and starts the app once the database is healthy. Give each Compose project its own secrets directory and port.

```powershell
./scripts/Initialize-LocalSecurity.ps1
docker compose ps
Invoke-RestMethod http://127.0.0.1:5080/api/health
```

Open [SmartSociety locally](http://127.0.0.1:5080/) and use the credential in the private `demo-accounts.json` file for `resident-101`, `resident-203` or `caretaker-1`. Keep that file and the MongoDB credential files with the same local project. The setup command can be re-run with the same files. The path is printed at the end of setup. Compose requires `SMARTSOCIETY_SECRETS_DIR`. To manage the stack from a new shell, set the same directory first.

```powershell
$env:SMARTSOCIETY_SECRETS_DIR = Join-Path $env:LOCALAPPDATA 'SmartSociety/smartsociety-local'
docker compose up --detach --wait --wait-timeout 120
```

For repeat starts, you can also set `SMARTSOCIETY_SECRETS_DIR` in the Git-ignored `.env` at the repository root. Use the absolute path to the existing directory, with forward slashes on Windows. Keep credential values in the secret files.

For host development using disposable data, install with `npm ci --prefix server` and `npm ci --prefix client`. Set `NODE_ENV=development`, `JWT_SECRET_FILE` and `DEMO_ACCOUNTS_FILE` in the API terminal. Use the `jwt-secret` and `demo-accounts.json` files generated for a local demo. Then run `npm run dev --prefix server` and `npm run dev --prefix client` in separate Windows PowerShell terminals. Vite proxies the API from [the local development UI](http://127.0.0.1:5173/). Setting an authenticated `MONGODB_URI` selects an external database and skips automatic demo data provisioning.

## Verification and results

### Isolated API suite

```powershell
$env:MONGOMS_SYSTEM_BINARY = (Resolve-Path -LiteralPath 'server/.mongodb-binaries/mongod-x64-win32-7.0.24.exe').Path
$env:MONGOMS_VERSION = '7.0.24'
npm test --prefix server
```

**10 passed, 0 failed.** The test database was a separate `MongoMemoryServer` process and used `smartsociety_test`, independently of the app's MongoDB configuration. The first Windows run hit `ENOSPC` while downloading the default MongoDB 8.3.16 archive, before any API assertions ran. The rerun used the already-cached 7.0.24 binary with the upgraded test package and driver. The authenticated Compose checks below used MongoDB 8.0.40.

| Case | Observed result |
| --- | --- |
| Resident and Caretaker sign-in | HTTP `200` for both roles. API profiles matched the stored roles and omitted hashes. Stored passwords passed bcrypt comparison at cost 12. |
| Invalid credentials and login throttling | Wrong password, unknown username, malformed password and a password longer than 72 UTF-8 bytes returned `401`. Repeated failures returned `429`. |
| Missing, invalid or expired authentication | Complaint list, detail, create and status update returned `401` without an accepted JWT. The legacy header conferred no access and `/api/demo/users` returned `404`. |
| Roles and Resident ownership | Caretaker create and Resident status update returned `403`. A different Resident could neither list nor fetch the fixture's complaint. An older complaint remained readable by its original owner. |
| Society isolation | A second society had independent lists. Out-of-society details and status updates returned `404`, including a record carrying a matching historical owner ID in a different society. Status stayed unchanged on rejected writes. |
| Complaint workflow | Invalid title returned `400`. Creation returned `201` with `Pending` and account-derived ownership, room and society. Caretaker updated to `In Progress` and `Resolved`. Resident read back `Resolved` with caretaker and resolution timestamp. |
| Production startup guard | Missing MongoDB configuration and an unauthenticated MongoDB URI each exited with code `1` before the HTTP listener started. |

### Isolated Docker and browser persistence

```powershell
./scripts/Initialize-LocalSecurity.ps1 -ProjectName smartsociety-module20-test -Port 5081
docker compose -p smartsociety-module20-test ps
Invoke-RestMethod http://127.0.0.1:5081/api/health
docker compose -p smartsociety-module20-test restart
docker compose -p smartsociety-module20-test up --detach --no-build --wait --wait-timeout 120
docker compose -p smartsociety-module20-test up --detach --build --force-recreate --wait --wait-timeout 120
```

- `docker compose config --quiet` and `docker compose build app` passed. Both services came up healthy and `/api/health` reported HTTP `200` with `database: connected`. The app listened on `127.0.0.1:5081`; MongoDB had no published host port.
- A read-only probe via `docker compose -p smartsociety-module20-test exec -T app node -` used the Node driver to verify MongoDB error code `13` for an unauthenticated complaint read, an admin `usersInfo` command by the application user, and an application-user read of another database. `connectionStatus` reported exactly `readWrite` on `smartsociety`, and the authenticated read of its complaints succeeded.
- Headless Chrome via Playwright Core loaded the UI and module asset, showed the invalid-credentials error, and completed Resident → Caretaker → Resident with isolated complaint `6b223ec7248c35f767679b78`. The second Resident saw no matching complaint. The first Resident saw `Resolved` after a browser reload. The response contained `updatedBy: caretaker-1` and `resolvedAt: 2026-12-16T07:33:28.389Z`.
- `Invoke-RestMethod` signed in as the Resident and fetched `GET /api/complaints/:id` before restart, after restart, and after forced container recreation. The complete payload matched each time. `docker inspect` showed that the MongoDB process start time changed on restart and the container ID changed on recreation. Both MongoDB mounts retained their identity throughout.
- First-user provisioning on the isolated stack initially rejected a database-only administrator role for creation via the localhost exception. It succeeded with `userAdminAnyDatabase` in `admin`. The runtime application user retained its single-database role.
- Re-running the setup on the existing isolated volume kept the test credentials valid and the resolved complaint readable. `docker compose -p smartsociety-module20-test stop` stopped the test containers while retaining `smartsociety-module20-test_mongo-data`.

### Existing local project migration

`./scripts/Initialize-LocalSecurity.ps1` migrated the existing `smartsociety-local` stack. The two services returned healthy on port `5080`. The app ran as UID `1000` with `NODE_ENV=production` and had no installed `mongodb-memory-server` package.

Before and after auth migration, `mongosh` read all complaints in `_id` order and computed a SHA-256 digest of their extended JSON. The existing database held **4 complaints** both times, with identical digest `bfb7319d38f2b798fe62810703b7bef18ffa5e1d357545a91b1f8714ea7f19dc`. `docker volume inspect` confirmed the same `smartsociety-local_mongo-data` volume with creation time `2026-12-15T13:22:37Z`. The `/data/configdb` Docker mount also kept its identity. Complaint writes for this verification used the isolated test stack. Through the original application's authenticated API, `resident-101` read back `6b213f59c664c9b1ec3ea56a` as `Pending` and `6b222fb4fb86d877b2f6ae11` as `Resolved`.

`git diff --check` and JavaScript syntax checks passed. A local exact-value check found none of the generated credentials among the changed or new repository files.

## Remaining security limits

- The loopback Compose app uses plain HTTP. Production TLS, MongoDB network and transport configuration, credential rotation, backup and restore, monitoring, and deployment are separate work.
- Browser session storage is readable by scripts running in the app origin. Sign-out removes the token from that tab. An issued token remains usable until expiration. Server-side revocation, MFA, account recovery and account lifecycle management are pending.
- Login throttling is process-local and uses the socket IP. Shared throttling and trusted-proxy configuration require review for a multi-instance or proxied service.
- The MongoDB runtime role permits database-wide read/write within `smartsociety`. Resident and society isolation is enforced by the complaint API. Full production role management and per-collection or per-tenant database policy are pending.
- The setup script stores local demo passwords and the provisioning account password in files outside the repository. Production secret storage and administrator access controls require separate configuration. Local recreation with retained volumes demonstrates persistence and does not exercise recovery from a lost volume.
