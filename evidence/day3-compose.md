# SmartSociety local Docker Compose verification

For the current authenticated Docker setup, use the [Module 20 security runbook](module20-security.md). The commands and outcomes below describe the earlier Module 19 run.

Verified on 15 December 2026 in the `IIST-Startup` SmartSociety checkout. Baseline `a0653ca` provided host run instructions and the [Day 2 verification](day2.md). This run introduced the [Dockerfile](../Dockerfile), [build context rules](../.dockerignore), and [Compose configuration](../compose.yaml). The existing Express server serves the built React UI and the complaint API on the same port.

## Start and inspect

Run from the repository root with Docker Desktop running.

```powershell
docker compose config --quiet
docker compose up --detach --build --wait --wait-timeout 120
docker compose ps
docker compose logs --tail 20 app mongo
curl.exe --noproxy '*' -fsS http://127.0.0.1:5080/api/health
```

Open [SmartSociety on localhost](http://127.0.0.1:5080/). Use `SMARTSOCIETY_PORT` to select a different loopback port before starting the stack if needed.

## Observed results

- Compose validation and the image build passed. The app ran as UID `1000`. Both containers reported `healthy`. The UI HTML and its React JavaScript bundle each returned HTTP `200`.
- `GET /api/health` returned HTTP `200` at every stage with `{"ok":true,"service":"smartsociety-complaint-api","database":"connected"}`.
- App logs showed `SmartSociety complaint API listening on http://localhost:5000` and `MongoDB mode: external`. MongoDB logged `Waiting for connections` and warned that database access control was disabled. Compose publishes only the app, on Windows loopback. The database port stays on the Compose network.
- The first image build picked up Windows `node_modules` and failed with `node.exe: not found`. Limiting the build context to source and lockfiles and copying only the client build inputs resolved the error. The server dependency installation reported `4 critical severity vulnerabilities` in its npm audit summary. Dependency remediation was outside this local run.
- `npm test --prefix server` passed both existing API tests against their separate temporary database.

## Complaint persistence

At 18:53:37 IST, `POST /api/complaints` as `resident-101` returned HTTP `201` for the synthetic complaint **IIST demo persistence 2026-12-15**. Its ID was `6b213f59c664c9b1ec3ea56a`, room `A-101`, and status `Pending`.

| Stage | App container | MongoDB container | Result |
| --- | --- | --- | --- |
| Before restart | `e19a0476eda3` | `a3476e249dc9` | GET by ID returned HTTP `200`. |
| After `docker compose restart` | `e19a0476eda3` | `a3476e249dc9` | Both start timestamps advanced. GET returned HTTP `200` and the same complete complaint payload. |
| After `docker compose up --detach --force-recreate --wait --wait-timeout 120` | `debf80d6d1e9` | `b7d67e927489` | Both container IDs changed. GET returned HTTP `200` and the same complete complaint payload. A direct MongoDB count for the ID was `1`. |

Docker inspection confirmed the read-write named volume `smartsociety-local_mongo-data` at `/data/db` before restart, after restart, and after recreation. The volume holds the database files across container replacement. Keep that volume to retain the record.

The stack was left running. Read back the saved complaint from PowerShell.

```powershell
curl.exe --noproxy '*' -fsS -H 'x-demo-user-id: resident-101' http://127.0.0.1:5080/api/complaints/6b213f59c664c9b1ec3ea56a
```

## IIST Module 19 verification, 16 December 2026 (IST)

All three mandatory checks in the original IIST student guide, **19. Docker mein apni app chalaaiye** (`d3-m19`), passed on the local `smartsociety-local` project using Docker Engine `29.10.1` and Compose `v5.8.1`.

| Mandatory pass check | Result | Observed evidence |
| --- | --- | --- |
| Compose configuration and service readiness | **PASS** | `docker compose config` exited `0`. The rendered config published only the app at `127.0.0.1:5080` and required healthy MongoDB before starting the app. `docker compose up --detach --build --wait --wait-timeout 120` completed with both services healthy. At each persistence stage, `GET /api/health` returned HTTP `200` with `ok: true` and `database: connected`. After recreation, the UI HTML and `/assets/index-DVGkQW8N.js` both returned HTTP `200`. The logs showed Express listening on port `5000`, external MongoDB mode, and MongoDB waiting for connections. |
| Containerized core browser/API flow | **PASS** | On the Compose app, resident `resident-101` created synthetic complaint `6b222fb4fb86d877b2f6ae11` for room `A-101` via `POST /api/complaints` (HTTP `201`, `Pending`). The caretaker list contained it once (HTTP `200`). Caretaker `caretaker-1` used `PATCH /api/complaints/:id/status` to move it to `In Progress` and then `Resolved` (HTTP `200` each). The resident read it back by ID (HTTP `200`, `Resolved`, `updatedBy: caretaker-1`, `resolvedAt: 2026-12-16T06:29:08.549Z`). |
| Data volume and recovery boundary | **PASS** | `docker inspect` showed the same read-write named volume, `smartsociety-local_mongo-data`, mounted at MongoDB's `/data/db` before restart, after restart, and after both containers were recreated. The new `Resolved` complaint and the 15 December `Pending` complaint (`6b213f59c664c9b1ec3ea56a`) each returned HTTP `200` with their complete payloads unchanged after both operations. A direct `mongosh` query after recreation found exactly one document per ID and confirmed the new document's `Resolved` status, caretaker ID, and resolution timestamp. |

**Express non-root runtime — PASS.** The app container reported `Config.User=node`. Inside the running container, `/proc/1/cmdline` showed `node src/server.js`. `/proc/1/status` showed real, effective, saved, and filesystem UIDs of `1000`, with all four GIDs also `1000`. The process check passed again in the replacement container.

| Persistence stage | App container | MongoDB container | Result |
| --- | --- | --- | --- |
| Before restart | `debf80d6d1e9` | `b7d67e927489` | Both healthy. Resident read-back established the baseline for both complaints. |
| `docker compose restart` | `debf80d6d1e9` | `b7d67e927489` | Both process start times advanced. Both services returned to healthy and both API payloads matched the baseline. |
| `docker compose up --detach --no-build --force-recreate --wait --wait-timeout 120` | `e97056c47b2e` | `e14be22739dd` | Both container IDs changed. Both services were healthy and both API payloads matched the baseline. |

The named volume used Docker's local driver and retained its creation timestamp `2026-12-15T13:22:37Z`. MongoDB's separate `/data/configdb` mount was also retained. The recovery proof covers local container replacement with the existing volume available. The stack was left running with both volumes attached.

Docker Desktop was initially stopped, and the Linux engine pipe was unavailable. After Docker Desktop started, the previous containers showed `Exited (255)`. The regular Compose startup brought both services to healthy. MongoDB again logged that access control was disabled. The server dependency audit warning recorded on 15 December is historical because this run reused the cached dependency installation layers.
