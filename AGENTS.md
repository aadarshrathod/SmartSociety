# SmartSociety agent guide

## Scope

SmartSociety is currently a complaint-only local MVP. Treat broader billing, visitors, notices, authentication, multi-society operations, and AI material as planned or documented design—not as implemented features.

## Start here

- Current product scope and run instructions: `audience-brief.md`
- Latest verification, repository visibility, and Day 3 next steps: `evidence/day2.md`
- Earlier browser verification and known duplicate issue: `ui-check.md`
- Resident-facing verified flow: `docs/resident-guide-v2.md`
- Product requirements: `docs/product-requirements.md`
- Business and founder context: `docs/founder-discovery.md`, `docs/society-market-research.md`
- Target architecture and data design: `docs/system-architecture.md`, `docs/database-design.md`
- Implementation sequence and unresolved decisions: `docs/development-roadmap.md`

## Important source files

- Frontend: `client/src/App.jsx`, `client/src/main.jsx`, `client/src/styles.css`
- Backend: `server/src/app.js`, `server/src/models/Complaint.js`, `server/src/db.js`
- Demo data/startup: `server/src/demoUsers.js`, `server/src/seed.js`, `server/src/server.js`
- Automated API tests: `server/test/complaints.test.js`

## Development preferences

- Preserve the small, testable vertical-slice approach in `docs/development-roadmap.md`.
- Keep business rules and authorization on the server; do not rely on the React role switcher as production authentication.
- Preserve society-level isolation, explicit statuses, auditability, human-reviewed money records, and optional/reviewable AI described in the design docs.
- Do not claim real OTP, WhatsApp, UPI verification, production persistence, or AI integration unless verified in code and tests.
- Use synthetic/demo data only unless the user explicitly provides an approved dataset.

## Setup, test, and deploy

### Windows local setup

- Required tools: Node.js 24.18.1 or a compatible current LTS, npm 12.0.2 or compatible, WSL2 with Ubuntu, and Docker Desktop.
- From the repository root, install dependencies:

      npm install --prefix server
      npm install --prefix client

- Start the API in a normal Windows PowerShell terminal on the host. The Codex AppContainer run could bind the port but could not accept host loopback connections:

      npm run dev --prefix server

- Start the React client in a second PowerShell terminal:

      npm run dev --prefix client

- Open `http://127.0.0.1:5173/` and check direct API health at `http://localhost:5000/api/health` and Vite proxy health at `http://127.0.0.1:5173/api/health`.
- Set `MONGODB_URI` in the server environment to use a configured database. The default ephemeral `mongodb-memory-server` database retains demo records during page reloads and loses them when the API/database process stops.
- Workstation checks:

      wsl.exe -d Ubuntu-24.04 -- bash -lc "printf 'WSL_OK\\n'; uname -sr"
      docker run --rm hello-world

### Tests and build

- API tests: `npm test --prefix server`.
- Client production build: `npm run build --prefix client`.
- Do not mark the API suite green when the local MongoDB test process fails to start; record the runtime failure separately from assertion failures.
- On 14 December 2026 the Windows host rerun passed both API tests and the client build. On 11 December, `mongodb-memory-server` failed before the API assertions ran. See `evidence/day2.md` and `setup-check.md`.

### Deployment status and planned steps

- Production deployment is not implemented or verified. There is currently no Dockerfile, CI pipeline, production MongoDB, authentication, monitoring, backup, or public application URL.
- When deployment work is authorized, use this sequence:
  1. Provision a persistent MongoDB and set `MONGODB_URI` and `PORT` as server secrets.
  2. Run `npm test --prefix server` and `npm run build --prefix client` in CI.
  3. Deploy the API with `npm start --prefix server` and serve `client/dist` from a static host or reverse proxy.
  4. Configure HTTPS, the API origin, health checks, logs, backups, and rollback before calling it production.
  5. Re-run the resident-to-caretaker smoke flow with synthetic data only.

## Current status

Implemented and locally verified: resident complaint submission, caretaker complaint visibility, `Pending`/`In Progress`/`Resolved` status updates, resident read-back after reload, basic validation, and the two API tests in `server/test/complaints.test.js`.

GitHub metadata showed the repository as public on 14 December 2026. See `evidence/day2.md` before using the historical private status in readiness material.

Not implemented: real authentication, production authorization/multi-tenancy, billing/payments, visitors, notices/notifications, attachments/categories/priorities/assignment/history, AI, and production operations.

## Pending work

1. Decide and implement the duplicate-complaint policy. The 11 December UI check found that an identical complaint was accepted. Blocking, warning, and intentional reopening are still product decisions.
2. Resolve the business decisions listed in `docs/founder-discovery.md`, `docs/product-requirements.md`, and the roadmap before expanding scope.
3. Continue the roadmap in order: authentication/tenant isolation, society and room data, billing/manual UPI review, caretaker operations, notices, visitors, then human-reviewed AI.
4. Add tests and security/audit coverage before describing any planned module as complete.

When continuing work, inspect the current code and latest verification report first, make the smallest scoped change, run the relevant tests/build, and update documentation only when the observed behavior changes.
