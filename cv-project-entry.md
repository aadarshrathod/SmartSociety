# CV project entry — SmartSociety

## Resume-ready version

**SmartSociety — AI-powered Society Management System**
*Complaint Management first working flow · MERN-oriented local prototype*

- Built a complaint-only local MVP that lets residents submit a title and description, lets caretakers view the demo-society queue and update status, and lets residents read the latest status after reload.
- Implemented a React/Vite frontend with a Node.js/Express API, Mongoose complaint model, MongoDB persistence, and a mongodb-memory-server fallback for local demonstrations.
- Added server-side demo-role checks, required-field and length validation, explicit Pending / In Progress / Resolved states, resolvedAt, and societyId-scoped complaint queries.
- Verified the vertical slice with **2/2 API tests passing**, a successful Vite production build, and a browser check where **6 of 7 acceptance cases passed**; the remaining failure is the known duplicate-complaint policy gap.

**Local demo:** http://localhost:5173/  
**API health:** http://localhost:5000/api/health

## Interview-safe technical summary

“I kept SmartSociety deliberately small: one complaint workflow for a society. The resident creates a complaint, the Express API validates and stores it in MongoDB through Mongoose, the caretaker updates one of three explicit statuses, and the resident reads the updated record back. I kept role checks on the server even though the UI has a demo account switcher. The current limitation is that this is a local prototype with synthetic accounts—not real authentication or production multi-tenancy—and the browser verification exposed that exact duplicate complaints are still accepted.”

## 60-second demo cue card

1. **0–6s:** Open http://localhost:5173/; identify it as SmartSociety, an AI-powered Society Management System whose first working flow is Complaint Management.
2. **6–18s:** Use synthetic **Asha Verma · A-101** in Resident view; submit a dummy complaint and point to Pending.
3. **18–30s:** Switch to synthetic **Ramesh Yadav** in Caretaker view; show the same complaint in the dashboard.
4. **30–43s:** Change Pending → In Progress → Resolved; point to the status counters.
5. **43–53s:** Switch back to Asha and reload; show Resolved in the resident list.
6. **53–60s:** State the boundary: local prototype, demo account switcher rather than real auth, and duplicate policy still open.

## Claims deliberately excluded

Do not add customers, revenue, employment, production deployment, user counts, business results, AI, payments, WhatsApp, OTP, or real authentication to this entry. Those are not implemented or verified in the current project.

## Source verification

The feature bullets are grounded in [client/src/App.jsx](client/src/App.jsx), [server/src/app.js](server/src/app.js), [server/src/models/Complaint.js](server/src/models/Complaint.js), and [server/test/complaints.test.js](server/test/complaints.test.js). Stack versions come from [client/package.json](client/package.json) and [server/package.json](server/package.json). The browser result and duplicate limitation come from [ui-check.md](ui-check.md); the local URLs and scope boundary come from [audience-brief.md](audience-brief.md) and [AGENTS.md](AGENTS.md).
