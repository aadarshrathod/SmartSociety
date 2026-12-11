# SmartSociety agent guide

## Scope

SmartSociety is currently a complaint-only local MVP. Treat broader billing, visitors, notices, authentication, multi-society operations, and AI material as planned or documented design—not as implemented features.

## Start here

- Current product scope and run instructions: `audience-brief.md`
- Latest browser verification and known duplicate issue: `ui-check.md`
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

## Current status

Implemented and locally verified: resident complaint submission, caretaker complaint visibility, `Pending`/`In Progress`/`Resolved` status updates, resident read-back after reload, basic validation, and the two API tests in `server/test/complaints.test.js`.

Not implemented: real authentication, production authorization/multi-tenancy, billing/payments, visitors, notices/notifications, attachments/categories/priorities/assignment/history, AI, and production operations.

## Pending work

1. Decide and implement the duplicate-complaint policy. The latest UI check found that an identical complaint is accepted; block vs warning vs intentional reopen is still a product decision.
2. Resolve the business decisions listed in `docs/founder-discovery.md`, `docs/product-requirements.md`, and the roadmap before expanding scope.
3. Continue the roadmap in order: authentication/tenant isolation, society and room data, billing/manual UPI review, caretaker operations, notices, visitors, then human-reviewed AI.
4. Add tests and security/audit coverage before describing any planned module as complete.

When continuing work, inspect the current code and latest verification report first, make the smallest scoped change, run the relevant tests/build, and update documentation only when the observed behavior changes.
