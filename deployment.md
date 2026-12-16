# SmartSociety deployment plan

**Prepared 16 December 2026 (IST). Actual deployment pending.** This is the prepared-plan deliverable for IIST Day 3 Module 20, *Build se custom domain tak*, §20.1 and the guided lab in `IIST-Day-3-Notes-Hinglish.md`. The module calls for the tested release, a phone test on the HTTPS domain, and a recorded way back to the last working release. The public URL and live evidence are pending.

## Architecture and verified baseline

The Dockerfile builds the React/Vite client and copies the static bundle into the Node.js 24 runtime image. Express runs as `node` on container port `5000`, serves the UI at `/`, and handles the relative `/api/*` calls on the same hostname. Use `app.example.com` as the placeholder for an approved subdomain. Serving the MVP at the subdomain root fits these routes and leaves the apex and `www` available for the website in the domain plan. [Dockerfile](Dockerfile) · [Express app](server/src/app.js) · [React client](client/src/App.jsx) · [Domain plan](domain-plan.md)

Cloudflare serves authoritative DNS. The planned initial DNS-only path is `phone/browser → VPS Traefik (HTTPS) → app:5000 → mongo:27017 (private Compose network)`. Dokploy manages the Compose project. Cloudflare Static Assets could host the Vite build, with a separate compatible API runtime, `/api` routing and authenticated MongoDB connection still needed. The VPS/Compose path preserves the verified single-origin Express and MongoDB setup. [Cloudflare Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Dokploy Compose domains](https://docs.dokploy.com/docs/core/docker-compose/domains)

Local security evidence from 16 December records 10 API tests passing, a successful Vite build, and zero findings in that run's npm audits. It also records password sign-in with bcrypt and a 30-minute JWT, resident ownership and society isolation, authenticated MongoDB with a scoped runtime user, and one resolved complaint surviving container restart and recreation. VPS routing, TLS, production operations and recovery from a lost volume still require verification. [Module 20 security evidence](evidence/module20-security.md)

## Target and ownership

| Decision | Planned target and remaining input |
| --- | --- |
| VPS and Dokploy | Use an authorized existing Linux VPS or the trainer's approved target. Confirm provider/account, region, operator, assigned IP, supported OS, and capacity for concurrent builds, MongoDB, logs and backups. Budget and acceptable downtime are pending. Estimate VPS charges, domain renewal, and off-VPS backup storage and transfer before choosing the target. |
| Domain and DNS | Use an approved project subdomain such as `app.example.com`. Confirm the registrant, the Cloudflare zone owner, the DNS operator and the hostname before scheduling a change. |
| Runtime and release | One Dokploy Docker Compose project with `app` and `mongo`. Record the tested source commit, app image ID or digest, exact MongoDB image version or digest, and deployment ID when available. |
| Data and recovery | Begin with synthetic complaint and account data on a VPS-specific MongoDB volume. Name the data and backup owner, secret custodian and rollback operator. Confirm backup storage, retention and acceptable data loss and recovery time. |

## VPS, Docker Compose and MongoDB

1. **Qualify the release.** Run the following in a clean checkout of the release candidate, then repeat the authenticated Compose smoke test from the local evidence. Docker builds must use the tested commit and its lockfiles. The current local files must be present in that future release source. Record the checks against the exact commit and built image. An API database startup failure leaves the test gate pending. [Local verification procedure](evidence/module20-security.md#verification-and-results)

   ```sh
   npm ci --prefix server
   npm ci --prefix client
   npm test --prefix server
   npm run build --prefix client
   docker compose config --quiet
   docker compose build app
   ```

2. **Prepare the authorized VPS.** Use a patched Dokploy-supported Linux host. Restrict key-based SSH and initial Dokploy access on `3000` to the operator network. Use the provider firewall to block public access to the panel, Docker APIs, and service ports `5000`, `5080` and `27017`. Expose Traefik's `80` and `443` for HTTP validation, redirects and HTTPS. Keep routine Dokploy access on a private or access-restricted HTTPS management endpoint. Check for port conflicts and verify the actual external reachability before opening the demo. [Dokploy installation](https://docs.dokploy.com/docs/core/installation) · [Dokploy security](https://docs.dokploy.com/docs/core/remote-servers/security)

3. **Prepare the deployment Compose definition.** Start with the local `compose.yaml` and use Dokploy's Docker Compose mode for the `build: .` workflow. Use a stable, VPS-specific project and named `mongo-data` volume mounted at `/data/db`. In the future deployment definition, omit the local loopback port publication and keep `mongo` unpublished. Attach only `app` to the Traefik-facing network and let `app` reach `mongo` on the private project network. Verify the generated routing and network selection, retain both health checks, and validate the effective definition before starting services. Start with manual releases pinned to the tested version. [Local Compose baseline](compose.yaml) · [Dokploy Docker Compose](https://docs.dokploy.com/docs/core/docker-compose) · [Dokploy Compose domains](https://docs.dokploy.com/docs/core/docker-compose/domains)

4. **Stage production-mode runtime settings.** Store fresh secrets in an operator-controlled location that survives Dokploy checkouts. Use Compose file secrets with read-only mounts for `app`. Keep `MONGODB_URI` and `JWT_SECRET` unset so the file-based settings below take effect. Verify the files are readable by the app user (UID `1000` in local verification) and inaccessible to unrelated users or services. Keep secret values out of source, images, browser configuration, command arguments, logs and evidence. Store the provisioning and demo-account credentials separately from the runtime mounts. [Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/) · [Runtime config](server/src/config.js) · [MongoDB config](server/src/db.js)

   | Setting | Planned value or source |
   | --- | --- |
   | `NODE_ENV`, `PORT` | `production` (already set in the runtime image), `5000` |
   | `MONGODB_HOST` | `mongo:27017` on the private network |
   | `MONGODB_PASSWORD_FILE` | `/run/secrets/mongo_app_password`, containing the scoped `smartsociety-app` password |
   | `JWT_SECRET_FILE` | `/run/secrets/jwt_secret`, containing a random signing key of at least 32 bytes |
   | `SMARTSOCIETY_SECRETS_DIR` | Protected host directory used to resolve the `mongo-app-password` and `jwt-secret` files at deployment time |

5. **Bootstrap MongoDB before opening the app route.** Start `mongo` with authentication and the assigned volume. For a fresh volume, use the verified bootstrap sequence from inside the MongoDB container over loopback. Create the first user administrator in `admin`, then `smartsociety-app` with only `readWrite` on `smartsociety` and authentication against that database. On an initialized volume, use the existing administrator and verify the roles and runtime login. The MongoDB ping is a startup check. Verify an authenticated read before starting the app. Use a Linux-compatible invocation of `bootstrap-mongo.js` and the one-off `src/provision-demo.js` with protected stdin for the synthetic demo credentials. Use the Windows setup as the sequence reference. Start the app privately and wait for `/api/health` to report the database connected. Evaluate MongoDB transport TLS before any cross-host database connection or production use. [Bootstrap script](scripts/bootstrap-mongo.js) · [Local setup reference](scripts/Initialize-LocalSecurity.ps1) · [MongoDB localhost exception](https://www.mongodb.com/docs/v8.0/core/localhost-exception/)

6. **Verify the proxy and operating limits.** The current login limiter uses the socket IP and process-local counters. Behind Traefik, users can share one application-side login limit. Keep the initial demo to authorized testers, verify that behavior on the actual proxy path, and agree on per-client throttling and trusted proxy headers before broad access. Monitor `/api/health`, app/proxy errors, disk, certificate expiry and backup failures. Keep real resident data gated on production access controls, account recovery and operational review. [Local security limits](evidence/module20-security.md#remaining-security-limits) · [Express behind proxies](https://expressjs.com/en/guide/behind-proxies/)

## Cloudflare DNS, custom domain and HTTPS

1. The DNS owner inventories the existing zone and saves the relevant records and TTLs. If Cloudflare already serves authoritative DNS, use that zone. For an approved migration, compare the imported zone with the original, preserve mail and verification records (MX, SPF, DKIM, DMARC and other TXT), review DNSSEC/DS, and apply Cloudflare's assigned nameservers at the registrar. Verify authority before changing the web record. [Cloudflare full DNS setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)
2. Create an `A` record for the selected app hostname pointing to the assigned VPS IPv4. Add `AAAA` only after verifying origin IPv6 routing and firewall behavior. Start with **DNS only** for certificate issuance and direct origin verification. Confirm public resolution and review conflicts on the app hostname. [Manage Cloudflare DNS records](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/) · [Cloudflare proxy status](https://developers.cloudflare.com/dns/proxy-status/)
3. In Dokploy's Compose **Domains** tab, bind the exact hostname to service `app`, path `/`, internal port `5000`, with path stripping off. Enable HTTPS with Let's Encrypt and redeploy the Compose project to apply the Traefik labels. Keep port `80` reachable for HTTP-01 and verify the HTTP-to-HTTPS redirect, the certificate hostname, trust chain and expiry before signing in. Keep application traffic on the HTTPS route and preserve the ACME challenge path. [Dokploy domain settings](https://docs.dokploy.com/docs/core/domains) · [Let's Encrypt challenge types](https://letsencrypt.org/docs/challenge-types/)
4. If edge proxying is later approved, verify the edge certificate and set **Full (strict)** for the intended hostname or approved zone scope. Keep `/api/*` uncached and verify origin certificate renewal and both TLS connections after the change. Re-run the smoke test through the selected DNS/proxy path. [Cloudflare SSL/TLS modes](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/)

## Module 20 live acceptance and evidence

All checks below are pending. Use an authorized phone on an external network and use synthetic data throughout.

| Check | Evidence to capture after execution |
| --- | --- |
| Target and release | Approved hostname, owner, runtime and database placement. Commit, app image ID or digest, Dokploy deployment ID and timestamp with timezone. |
| Public route and TLS | Actual HTTPS URL, DNS resolution, Dokploy binding, redirect, valid TLS certificate, UI load with assets, and a successful browser reload. Verify the private service ports have no public reachability. |
| Health and access | `GET /api/health` returns HTTP `200` with `ok: true` and `database: connected`. A complaint request without a JWT returns `401`. Confirm the second Resident cannot read the test complaint. Retain the isolated API suite result for the cross-society controls. |
| Phone workflow and persistence | Resident creates one complaint (`Pending`), Caretaker moves it to `In Progress` then `Resolved`, and Resident reloads and reads it back. Record the synthetic complaint ID, status and timestamp. After a controlled container restart, fetch the same record and confirm the same MongoDB volume remains attached. |
| Recovery | Record the last known good release, rollout rollback result, restored test record and elapsed recovery time after the rehearsals. Record the tested scope and any remaining limits. |

Save sanitized health, DNS, TLS, browser and rollback evidence with the release record. Keep passwords, tokens, authorization headers and connection strings out of screenshots and logs.

## Rollback and data recovery

**Before a release.** Preserve the last known good app image and source commit, the matching Compose and route settings, the MongoDB image and volume identity, and a recent encrypted off-VPS backup. For the planned standalone MongoDB, quiesce writes during the authenticated `mongodump` so the backup reflects a consistent state. Use dedicated backup access and document how MongoDB users and roles are recreated from protected credentials. Restore with `mongorestore` into an isolated MongoDB instance on a separate volume, then verify users, indexes and a known complaint ID/status. Record the backup timestamp and recovery time. [MongoDB dump](https://www.mongodb.com/docs/database-tools/mongodump/) · [MongoDB restore](https://www.mongodb.com/docs/database-tools/mongorestore/)

**App or route failure.** Roll back on persistent health failure, an unusable TLS/route, a failed complaint flow, or a failed access check. Restrict traffic immediately for an access failure. If data is compatible, redeploy the retained app image and appropriate prior Compose/Traefik settings to the same Dokploy Compose project with its existing MongoDB volume and compatible credentials. Use the recorded image and definition as the manual rollback path. If the release changed only DNS or proxy routing, restore the saved values for the app hostname and allow for DNS caches. On the first release, withdraw the failing route and retain the database volume if there is no previous healthy deployment. [Dokploy Compose deployments](https://docs.dokploy.com/docs/core/docker-compose)

**Database failure.** Pause writes and preserve the failed volume. Recover to a separate volume using the verified backup and compatible MongoDB version. Validate the restored accounts, indexes and complaint read-back before an approved cutover, including the backup timestamp and any intervening writes at risk. Keep application rollback on its matching database version and preserve the live data volume during app-only recovery. Repeat the HTTPS, API health, role and complaint checks before reopening traffic.
