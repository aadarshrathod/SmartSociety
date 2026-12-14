# SmartSociety — AI-powered Society Management System

**Current working slice:** Complaint management only
**Users:** Resident and Caretaker  
**Technology:** MERN-oriented demo — React/Vite client, Node/Express API, Mongoose, MongoDB  
**Status:** Local complaint MVP verified on 14 December 2026. See [Day 2 verification](evidence/day2.md).

SmartSociety is the broader AI-powered Society Management System vision. Complaint Management is its first working user flow; the current local MVP does not yet include an AI integration or the broader society modules.

## 1. Selected problem

Residents currently call the caretaker to report complaints. Complaints are not recorded in a proper system, so the resident must call again to ask whether a non-visible problem has been resolved.

## 2. Current workflow

1. Resident calls the caretaker.
2. Caretaker remembers the complaint.
3. Caretaker calls a relevant worker, such as a plumber or electrician.
4. Resident calls again to ask for progress when the resolution is not visible.

## 3. Smallest useful product built

The demo implements one end-to-end complaint flow:

1. Resident submits a complaint with a title and description.
2. API validates and saves the complaint through Mongoose into MongoDB.
3. Caretaker sees all demo-society complaints in a dashboard.
4. Caretaker changes status to Pending, In Progress, or Resolved.
5. Resident refreshes their view and sees the updated status.

Billing, payments, visitors, notices, AI, real authentication, file attachments, and notifications are intentionally not implemented.

## 4. Synthetic demo accounts

| Account | Role | Room |
|---|---|---|
| Asha Verma | Resident | A-101 |
| Kabir Khan | Resident | B-203 |
| Ramesh Yadav | Caretaker | Demo society |

These are synthetic records. No real personal data is used.

## 5. Run instructions

Prerequisites:

- Node.js v24.18.1 or compatible current LTS
- npm v12.0.2 or compatible

Install dependencies from the repository root:

    npm install --prefix server
    npm install --prefix client

Start the API in one normal Windows PowerShell terminal on the host:

    npm run dev --prefix server

Start the React client in another terminal:

    npm run dev --prefix client

Open:

- UI: http://127.0.0.1:5173/
- API health: http://localhost:5000/api/health
- API health through Vite: http://127.0.0.1:5173/api/health

The API uses the server's `MONGODB_URI` environment variable for a configured database. By default, `mongodb-memory-server` provides a temporary local MongoDB. Records survive a browser reload while the same server is running and are lost when the API/database process stops.

For a persistent local MongoDB:

    $env:MONGODB_URI='mongodb://127.0.0.1:27017/smartsociety'
    npm run dev --prefix server

## 6. Model and effort verification

Verified from the active Codex chat configuration:

- Model: gpt-5.6-luna
- Current reasoning effort: xhigh
- High reasoning effort: supported by the available model settings

No unknown model name was assumed for this build.

## 7. Actual verification evidence

This section contains the actual verification evidence.

### Automated API verification

Command:

    npm test

Result:

    ✔ resident submits a complaint and caretaker changes its status
    ✔ resident cannot update complaint status
    ℹ tests 2
    ℹ pass 2
    ℹ fail 0

The first test covers:

- Resident creates a complaint with status Pending.
- Caretaker changes it to In Progress.
- Caretaker changes it to Resolved.
- Resolved time is stored.
- Resident reads the final Resolved status.

The second test verifies that a Resident cannot change complaint status.

### Client build verification

Command:

    npm run build

Result:

    vite v7.3.8 building client environment for production
    29 modules transformed
    dist/index.html generated
    dist/assets generated
    built successfully

### Live local HTTP verification

The API and Vite UI were started together in a controlled local run and then stopped after verification.

    API URL: http://127.0.0.1:5000/api/health
    API health: True / connected
    UI URL: http://127.0.0.1:5173/
    UI HTTP status: 200
    UI contains SmartSociety: True
    UI contains React root mount: True

End-to-end API evidence from the same local run:

    createdStatus: Pending
    caretakerComplaintCount: 3
    caretakerUpdatedStatus: In Progress
    residentUpdatedStatus: In Progress

This confirms that a complaint created by the Resident is visible to the Caretaker and that the updated status is visible again to the Resident. The automated test additionally confirms the final Resolved transition.

## 8. Remaining gaps

- Demo account switching is not real authentication.
- The fallback database is ephemeral unless MONGODB_URI points to a persistent MongoDB.
- No password/OTP/session security exists yet.
- No society-admin onboarding or true multi-tenant authorization exists in this small slice.
- No attachments, complaint categories, priority rules, worker assignment, escalation, comments, or audit timeline are implemented.
- No push, SMS, email, or WhatsApp integration exists.
- No AI integration exists.
- No production deployment, backup, monitoring, or privacy review has been performed.
- Complaint status updates are currently direct caretaker actions without a separate event-history collection.

## 9. Scope discipline

This demo intentionally proves the complaint-management workflow before adding billing, payments, visitors, notices, or AI. Existing research and planning documents remain in the repository and are not replaced by this task.
