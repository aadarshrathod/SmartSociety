# SmartSociety agent guide

## Scope

SmartSociety is a complaint-only local MVP with JWT sign-in and society-scoped complaint access. Treat billing, visitors, notices, society administration and AI material as planned design.

## Start here

- Current product scope and run instructions: `audience-brief.md`
- Current local security runbook and verification: `evidence/module20-security.md`
- Historical verification and repository visibility: `evidence/day2.md`
- Earlier browser verification and known duplicate issue: `ui-check.md`
- Resident-facing verified flow: `docs/resident-guide-v2.md`
- Product requirements: `docs/product-requirements.md`
- Business and founder context: `docs/founder-discovery.md`, `docs/society-market-research.md`
- Target architecture and data design: `docs/system-architecture.md`, `docs/database-design.md`
- Implementation sequence and unresolved decisions: `docs/development-roadmap.md`

## Important source files

- Frontend: `client/src/App.jsx`, `client/src/main.jsx`, `client/src/styles.css`
- Backend: `server/src/app.js`, `server/src/auth.js`, `server/src/models/Complaint.js`, `server/src/models/User.js`, `server/src/db.js`
- Demo data/startup: `server/src/demoUsers.js`, `server/src/seed.js`, `server/src/server.js`
- Automated API tests: `server/test/complaints.test.js`

## Development preferences

- Preserve the small, testable vertical-slice approach in `docs/development-roadmap.md`.
- Derive account role, society and room on the server for every authenticated complaint request.
- Preserve society-level isolation, explicit statuses, auditability, human-reviewed money records, and optional/reviewable AI described in the design docs.
- Do not claim real OTP, WhatsApp, UPI verification, production persistence, or AI integration unless verified in code and tests.
- Use synthetic/demo data only unless the user explicitly provides an approved dataset.

## Setup, test, and deploy

### Windows local setup

- Required tools: Node.js 24.18.1 or a compatible current LTS, npm 12.0.2 or compatible, WSL2 with Ubuntu, and Docker Desktop.
- From the repository root, install dependencies:

      npm install --prefix server
      npm install --prefix client

- For local Compose with authenticated persistent MongoDB, run `./scripts/Initialize-LocalSecurity.ps1` in PowerShell 7 and follow `evidence/module20-security.md`.
- For host development, configure `JWT_SECRET_FILE` and a MongoDB connection. To use temporary development MongoDB, explicitly set `NODE_ENV=development` and `DEMO_ACCOUNTS_FILE`. Start the API in normal Windows PowerShell:

      npm run dev --prefix server

- Start the React client in a second PowerShell terminal:

      npm run dev --prefix client

- Open `http://127.0.0.1:5173/` and check direct API health at `http://localhost:5000/api/health` and Vite proxy health at `http://127.0.0.1:5173/api/health`.
- Set `MONGODB_URI` in the server environment for an external database. The optional temporary development database retains demo records during page reloads and loses them after the API/database process stops.
- Workstation checks:

      wsl.exe -d Ubuntu-24.04 -- bash -lc "printf 'WSL_OK\\n'; uname -sr"
      docker run --rm hello-world

### Tests and build

- API tests: `npm test --prefix server`.
- Client production build: `npm run build --prefix client`.
- Do not mark the API suite green when the local MongoDB test process fails to start; record the runtime failure separately from assertion failures.
- On 14 December 2026 the Windows host rerun passed both API tests and the client build. On 11 December, `mongodb-memory-server` failed before the API assertions ran. See `evidence/day2.md` and `setup-check.md`.

### Deployment status and planned steps

- Docker Compose provides the authenticated local demo. See `evidence/module20-security.md` for setup and persistence results. Production CI, managed MongoDB, account lifecycle controls, monitoring, backups, and public deployment remain pending.
- When deployment work is authorized, use this sequence:
  1. Provision an authenticated persistent MongoDB. Configure `NODE_ENV=production`, `PORT`, `MONGODB_URI`, and a privately supplied `JWT_SECRET` or `JWT_SECRET_FILE`.
  2. Run `npm test --prefix server` and `npm run build --prefix client` in CI.
  3. Deploy the API with `npm start --prefix server` and serve `client/dist` from a static host or reverse proxy.
  4. Configure HTTPS, the API origin, health checks, logs, backups, and rollback before calling it production.
  5. Re-run the resident-to-caretaker smoke flow with synthetic data only.

## Current status

Implemented and locally verified are JWT login for Resident and Caretaker, ownership and society-scoped access, complaint submission, `Pending`/`In Progress`/`Resolved` updates, resident read-back, and basic complaint validation. Current isolated API verification is in `server/test/complaints.test.js`.

GitHub metadata showed the repository as public on 14 December 2026. See `evidence/day2.md` before using the historical private status in readiness material.

Remaining work includes account onboarding and recovery, society administration, billing/payments, visitors, notices/notifications, attachments/categories/priorities/assignment/history, AI, and production operations.

## Pending work

1. Decide and implement the duplicate-complaint policy. The 11 December UI check found that an identical complaint was accepted. Blocking, warning, and intentional reopening are still product decisions.
2. Resolve the business decisions listed in `docs/founder-discovery.md`, `docs/product-requirements.md`, and the roadmap before expanding scope.
3. Continue the roadmap with account lifecycle, society and room data, billing/manual UPI review, caretaker operations, notices, visitors, then human-reviewed AI.
4. Add tests and security/audit coverage before describing any planned module as complete.

When continuing work, inspect the current code and latest verification report first, make the smallest scoped change, run the relevant tests/build, and update documentation only when the observed behavior changes.
