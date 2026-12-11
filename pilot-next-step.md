# Customer pilot proposal draft — SmartSociety

> **Proposal only:** This is a draft for discussion with the caretaker and society management. No pilot has started, no customer relationship is being claimed, and no message has been sent.

## Subject

Proposal: six-month free learning pilot for SmartSociety complaint management

## Message

Dear [Caretaker / Society Management Name],

I am developing SmartSociety for the Society Management domain. I have a working local MVP for one narrow problem: making resident complaints visible to the caretaker so residents do not need to repeatedly call for a status update.

I would like to propose a limited, six-month free learning pilot for complaint management only. The purpose would be to demonstrate the workflow, learn from a small group of participants, and decide—based on evidence and your feedback—whether the product should be improved further. This is not a claim that the system is production-ready or that it has already been adopted by this society.

## What the current MVP can demonstrate

1. A Resident submits a complaint with a title and description.
2. The complaint is stored with Pending status.
3. The Caretaker sees the complaint queue.
4. The Caretaker changes the status to Pending, In Progress, or Resolved.
5. The Resident checks the same complaint and sees the latest status after reload.

The current local stack is React/Vite, Node.js/Express, Mongoose, and MongoDB. The verified demo has basic required-field validation, server-side demo-role checks, and API tests. The demo uses synthetic accounts and a local URL; it is not a public hosted service.

## Proposed six-month learning scope

This is a suggested starting scope, not an existing user count or customer commitment.

- **Duration:** Six months from an agreed start date, with no fee proposed for this learning pilot.
- **Participants:** One nominated caretaker/coordinator and up to 5–10 volunteer residents. The society may choose a smaller group.
- **Workflow:** Complaint title and description, caretaker queue, three status values, and resident status read-back.
- **Operating model:** Supervised local demonstration/testing on an agreed computer or environment. The current localhost URL is http://localhost:5173/ when the application is running; it is not a public link.
- **Data:** Start with synthetic/demo data. Do not enter real resident personal data until the society approves the access, privacy, retention, and security approach.
- **Out of scope:** Billing, payments, visitors, notices, notifications, attachments, categories, priorities, assignment, escalation, comments, AI, WhatsApp, OTP, and production operations.

The current MVP has no real authentication or production multi-tenancy. Therefore, a real resident-facing rollout should be treated as a later decision gate, not assumed as part of this proposal. The exact duplicate-complaint test also showed that an identical complaint is currently accepted; the pilot would record this as a known learning issue rather than promise deduplication.

## Learning questions and review points

No outcome is being claimed in advance. We would review observations, not promise a reduction in calls or resolution time.

| Review point | Questions to discuss | Decision |
|---|---|---|
| Before start | Is the complaint-only workflow relevant? Who is the coordinator? Which synthetic data may be used? | Approve or revise the pilot scope and access rules. |
| End of Month 1 | Can the caretaker find a new complaint and update its status? Can a resident read the status back? | Continue, simplify the workflow, or pause. |
| End of Month 2 | Which fields are missing or confusing? Are duplicate complaints occurring during testing? | Prioritize validation and duplicate-policy work. |
| End of Month 3 | Is the queue usable for the selected participants on the agreed device/setup? | Continue with the same group or change the test group. |
| End of Month 4 | Which limitation blocks useful testing: local access, authentication, tenant isolation, or workflow detail? | Select the next technical gate; do not expand scope automatically. |
| End of Month 5 | Are caretaker and resident instructions clear? Which feedback is essential before any wider test? | Prepare a written recommendation. |
| End of Month 6 | What was learned, what remains unverified, and is there a reason to continue? | Stop, extend the learning pilot by agreement, or plan a separate production-readiness phase. |

Suggested evidence to review at each checkpoint: number of test complaints submitted, whether the caretaker could see and update them, whether residents could read the latest status after reload, validation issues, duplicate attempts, and qualitative feedback. These are proposed measurements, not existing results.

## AI budget and guardrails

- **Base pilot AI budget:** ₹0. The current MVP has no AI integration, so no AI spend is required for the complaint workflow.
- **Optional future experiment:** Only after a separate review and written approval, we could evaluate a small human-reviewed suggestion feature. It must never silently submit or resolve a complaint.
- **Unconfirmed planning assumption:** If an optional AI experiment is approved later, use a provisional ceiling of **₹2,000 per month**, or **₹12,000 for six months**, solely for planning discussion. This is not a quote, approved budget, funding commitment, or expected spend; no provider, model, contract, or pricing has been selected.
- **If the assumption is not approved:** Keep AI out of the pilot and actual AI spend at ₹0.

## Known limitations and safety conditions

- The Resident/Caretaker switcher uses synthetic demo accounts and is not real login, OTP, password, session, or production authorization.
- The current fallback database is ephemeral unless a configured MongoDB URI is used; data can disappear when the API process stops.
- Production tenant isolation, backups, monitoring, privacy review, and deployment operations are not implemented or verified.
- Exact duplicate complaints are currently accepted; the society’s desired rule—block, warn, or allow intentional reopening—must be decided before treating deduplication as complete.
- No billing, payment verification, visitor, notice, notification, WhatsApp, or AI capability should be inferred from this pilot.

## Requested next action

If this sounds useful, please nominate one caretaker/coordinator and schedule a 20-minute demo. In that meeting, we can:

1. Walk through one synthetic resident complaint from submission to Resolved.
2. Confirm whether a six-month free learning pilot is of interest.
3. Agree on the participant limit, data rules, review dates, and the local testing setup.
4. Decide whether the base pilot should remain AI-free at ₹0 and whether the optional, unconfirmed AI budget assumption should be rejected or considered later.

No pilot access or real resident data should begin until the society management has explicitly approved the scope and operating conditions.

Regards,  
[Your Name]  
[Phone] · [Email]

## Source verification

The working feature boundary, local URLs, test results, and limitations are taken from [product-proof.md](product-proof.md), [AGENTS.md](AGENTS.md), [cv-project-entry.md](cv-project-entry.md), and [ui-check.md](ui-check.md). The six-month duration, participant limit, review cadence, free-pilot terms, and AI budget are proposals or planning assumptions in this draft, not verified facts about an existing pilot.
