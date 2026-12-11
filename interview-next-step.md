# Interview follow-up draft — SmartSociety

> Draft only. This message has not been sent. Replace the bracketed fields before using it.

## Subject

Follow-up: SmartSociety complaint-management MVP demo for the MERN Developer role

## Message

Dear [Hiring Manager / Interviewer Name],

Thank you for the opportunity to discuss the MERN Developer role at [Company Name]. I wanted to share a small working project that demonstrates how I approach a product problem end to end.

SmartSociety is my Society Management complaint-management MVP. It is intentionally a local prototype, not a production product. The verified workflow is:

- A Resident submits a complaint with a required title and description.
- The Node.js/Express API validates and stores it through Mongoose in MongoDB with an initial Pending status.
- A Caretaker sees the complaint queue and can move a complaint through Pending, In Progress, and Resolved.
- The Resident can switch back or reload and read the latest status.

The implementation uses React/Vite on the frontend and Node.js/Express, Mongoose, and MongoDB on the backend. I kept role checks on the server: only a Resident can create a complaint, only a Caretaker can update status, and the automated test verifies that a Resident status-update attempt returns HTTP 403. The project also includes required-field and length validation, societyId-scoped complaint queries, timestamps, and resolvedAt when a complaint is resolved.

Verification completed in the current project:

- 2/2 automated API tests passed.
- The Vite production build completed successfully.
- The browser check passed submission, empty-input validation, caretaker visibility, status transitions, resident read-back, and reload persistence.
- The same browser check identified one known gap: an identical complaint is currently accepted because the duplicate-complaint policy has not yet been implemented.

The local demo is available when the application is running:

- UI: http://localhost:5173/
- API health: http://localhost:5000/api/health

The current demo uses synthetic accounts and a UI account switcher; it does not claim real authentication, production multi-tenancy, customer adoption, revenue, or AI integration. I would be happy to walk through the 60-second flow and explain the API, validation, persistence, and testing decisions.

Would you be open to a 15–20 minute technical follow-up in which I demonstrate the flow and discuss how I would take the prototype toward production authentication, tenant isolation, and a server-side duplicate policy?

Regards,  
[Your Name]  
[Phone] · [Email] · [GitHub / Portfolio]

## Clear next action

Send only after replacing the placeholders and confirming that the local demo can be started. If the company cannot access localhost, offer a screen-share or provide the repository through the company’s approved channel; do not describe the local URL as a public deployment.

## Source verification

The feature and limitation claims above are grounded in [product-proof.md](product-proof.md), [cv-project-entry.md](cv-project-entry.md), [AGENTS.md](AGENTS.md), and [ui-check.md](ui-check.md). The implementation sources are linked from the product proof, including [client/src/App.jsx](client/src/App.jsx), [server/src/app.js](server/src/app.js), and [server/test/complaints.test.js](server/test/complaints.test.js).
