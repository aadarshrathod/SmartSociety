# SmartSociety — AI-powered Society Management System

## Product proof and 60-second demo

> **Status:** Complaint-only local MVP/prototype for the Society Management domain. This document describes only the behavior verified in the repository and local checks; it does not claim production authentication, customers, revenue, deployment, or adoption.

## Product in one sentence

SmartSociety’s first working flow turns a resident’s complaint into a shared record: the resident submits it once, the caretaker sees the queue and updates the status, and the resident can read the latest status after reload.

The problem and this end-to-end scope are documented in [audience-brief.md](audience-brief.md) and [AGENTS.md](AGENTS.md). The interface also states the same scope in [client/src/App.jsx](client/src/App.jsx).

## What is actually working

1. A resident submits a complaint with a required title and description.
2. The API validates the fields, saves the complaint through Mongoose, and creates it as **Pending**.
3. The caretaker sees the demo-society complaint queue.
4. The caretaker can set the status to **Pending**, **In Progress**, or **Resolved**.
5. Resolving a complaint stores resolvedAt.
6. The resident can fetch their own complaints and see the updated status after switching back or reloading.

These behaviors are implemented in [client/src/App.jsx](client/src/App.jsx), [server/src/app.js](server/src/app.js), and [server/src/models/Complaint.js](server/src/models/Complaint.js). The API lifecycle and resident read-back are asserted in [server/test/complaints.test.js](server/test/complaints.test.js). The browser report records the same flow as passing, including reload persistence, in [ui-check.md](ui-check.md).

The demo accounts are synthetic only: Asha Verma (Resident, A-101), Kabir Khan (Resident, B-203), and Ramesh Yadav (Caretaker). They are defined in [server/src/demoUsers.js](server/src/demoUsers.js); no real personal data was used in the browser verification.

## 60-second product demo sequence

Use the local UI at http://localhost:5173/ with the API running at http://localhost:5000.

| Time | Screen action | What to say/show |
|---|---|---|
| 0–6s | Open the UI and point to the “Complaint Management · Demo” label. | “This is SmartSociety, an AI-powered Society Management System. Complaint Management is the first working local flow, addressing the repeated call-and-follow-up problem.” |
| 6–18s | Stay on the Resident view as **Asha Verma · A-101**. Enter a dummy title and description, then submit. | “A resident records the issue once with enough detail for the caretaker.” Show the new card appearing with **Pending**. |
| 18–30s | Switch the UI’s **demo account** to **Caretaker · Ramesh Yadav**. | “The caretaker gets a queue of complaints from the demo society.” Show the complaint, reporter, room, and description. |
| 30–43s | Change the complaint from **Pending** to **In Progress**, then to **Resolved**. | “The caretaker owns the status update. The dashboard counters update with each state.” |
| 43–53s | Switch back to Asha’s Resident view and refresh/reload. | “The resident can read back the same record and see **Resolved** after reload.” |
| 53–60s | End on the resident card and state the boundary. | “This proves the complaint workflow locally. It is still a prototype: the role switcher is not real authentication, and duplicate-complaint policy is still open.” |

The exact browser acceptance run recorded submission, empty-field validation, caretaker visibility, both status transitions, resident read-back, and reload persistence as **PASS**. It recorded exact duplicate submission prevention as **FAIL** because the second identical complaint was accepted. See [ui-check.md](ui-check.md).

## Technology stack

- **Frontend:** React 19.1.1 and React DOM 19.1.1, bundled with Vite. The declared client dependency is Vite ^7.1.7; the verified build printed Vite 7.3.8. See [client/package.json](client/package.json).
- **Backend:** Node.js with Express 5.1.0, CORS, and dotenv. See [server/package.json](server/package.json) and [server/src/app.js](server/src/app.js).
- **Data:** Mongoose 8.18.0 with MongoDB. When MONGODB_URI is absent, [server/src/db.js](server/src/db.js) starts mongodb-memory-server 10.2.0 for an ephemeral local demo database.
- **Testing:** Node’s built-in test runner with Supertest 7.1.4. See [server/test/complaints.test.js](server/test/complaints.test.js).

## Technical decisions visible in the implementation

- **Small vertical slice:** The implementation deliberately stays within complaint submission, caretaker handling, and resident status read-back; billing, visitors, notices, AI, and other planned modules are outside the current scope.
- **Explicit state model:** Pending, In Progress, and Resolved are the only allowed complaint statuses in both the API and Mongoose schema.
- **Server-side role checks:** The API permits only a Resident to create a complaint and only a Caretaker to update status. A Resident status-update attempt returns HTTP 403 in the automated test.
- **Basic input validation:** Title and description are required and capped at 120 and 2,000 characters respectively, in both the request validation and schema.
- **Society-scoped queries in this slice:** Complaint reads and status updates include the requesting demo user’s societyId. This is an implemented query boundary for the demo, not a claim of production multi-tenancy.
- **Persistence choice:** The API uses a configured MongoDB URI when provided; otherwise it uses an ephemeral MongoDB instance so the demo can run locally without a persistent database. Data in the fallback disappears when the API process stops.
- **Simple audit fields, not an audit timeline:** The model stores updatedBy, timestamps, and resolvedAt, but the repository explicitly notes that there is no separate event-history collection.

## Verification results

### Automated API tests

Re-run in this task:

    npm test --prefix server
    ✔ resident submits a complaint and caretaker changes its status
    ✔ resident cannot update complaint status
    ℹ tests 2
    ℹ pass 2
    ℹ fail 0

The first test asserts creation as Pending, caretaker transitions through In Progress and Resolved, resolvedAt, and resident read-back. The second asserts that a Resident cannot update status. Source: [server/test/complaints.test.js](server/test/complaints.test.js).

### Client build

Re-run in this task:

    npm run build --prefix client
    vite v7.3.8
    ✓ 29 modules transformed.
    ✓ built successfully

Source command and prior verification record: [client/package.json](client/package.json) and [audience-brief.md](audience-brief.md).

### Local HTTP check

The local API and UI were started together and queried before being stopped:

- API health: http://127.0.0.1:5000/api/health returned HTTP 200 with {"ok":true,"service":"smartsociety-complaint-api","database":"connected"}.
- UI: http://127.0.0.1:5173/ returned HTTP 200 and contained SmartSociety plus the React root mount.
- User-facing run URLs documented by the project: http://localhost:5173/ and http://localhost:5000/api/health.

The URL conventions and earlier live verification are recorded in [audience-brief.md](audience-brief.md) and [ui-check.md](ui-check.md).

## Remaining limitations — say these plainly in the interview

- The Resident/Caretaker switcher selects synthetic demo accounts; it is not real login, OTP, password, session, or production authorization.
- This is not production multi-tenancy. The current slice uses one synthetic demo-society-1; production tenant isolation is listed as not implemented.
- Without MONGODB_URI, the fallback database is ephemeral and its records disappear when the API stops.
- Exact duplicate complaints are currently accepted. The product decision—block, warn, or intentionally reopen—has not been made.
- There are no billing/payments, visitors, notices/notifications, attachments, categories, priorities, assignment, escalation, comments, separate history/audit timeline, AI, deployment, backups, monitoring, or privacy review in this MVP.
- No claims are made here about customers, revenue, employment, production usage, or business outcomes.

These limits are directly reflected in [AGENTS.md](AGENTS.md), [audience-brief.md](audience-brief.md), [ui-check.md](ui-check.md), and the application source.

## Source trail

| Fact group | Original source |
|---|---|
| Product scope, problem, run commands, URLs, prior verification, limitations | [audience-brief.md](audience-brief.md), [AGENTS.md](AGENTS.md) |
| Latest browser acceptance results and duplicate issue | [ui-check.md](ui-check.md) |
| Resident UI, caretaker dashboard, status options, demo account switcher | [client/src/App.jsx](client/src/App.jsx) |
| API routes, validation, role checks, society scoping | [server/src/app.js](server/src/app.js) |
| Complaint schema, statuses, timestamps, indexes | [server/src/models/Complaint.js](server/src/models/Complaint.js) |
| Demo users and synthetic society | [server/src/demoUsers.js](server/src/demoUsers.js) |
| MongoDB / ephemeral fallback | [server/src/db.js](server/src/db.js) |
| Dependency versions and scripts | [client/package.json](client/package.json), [server/package.json](server/package.json), [package.json](package.json) |
| Automated API assertions | [server/test/complaints.test.js](server/test/complaints.test.js) |
