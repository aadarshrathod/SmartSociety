# SmartSociety — Development Roadmap

**Product:** SmartSociety – AI-powered Multi-Society Management Platform  
**Roadmap scope:** Beginner-friendly, real-world MVP  
**Document status:** Active implementation roadmap; the complaint-only local MVP is implemented and locally verified. The remaining phases below are planned work and are not complete.  
**Date:** 10 December 2026

## 1. Roadmap approach

SmartSociety should be delivered as a sequence of small, testable vertical slices. Each phase must leave the product in a usable state and must not move unresolved business rules into hidden implementation assumptions.

The priority is to replace:

- registers and WhatsApp-based room-wise payment tracking;
- caretaker phone calls for complaints;
- manual complaint follow-up;
- paper-based visitor entry at the gate.

The first release should prove operational value with one pilot society or rental building. Adoption will be validated after demonstrating the working MVP, so product success must be measured in real workflows rather than app-install numbers.

### Product principles for delivery

1. Build tenant isolation before adding feature breadth.
2. Persist a clear status and actor for every important action.
3. Make money workflows human-verifiable.
4. Keep AI optional and reviewable.
5. Deliver responsive screens that work for residents, guards, caretakers, and admins.
6. Do not build a real integration until its provider, credentials, privacy, and acceptance criteria are approved.

## 2. Before implementation: decision gate

This is a product and technical readiness phase, not application coding.

### Decisions required

- Is resident login OTP-based, password-based, or both?
- Can one mobile number belong to multiple societies?
- Does room mean flat, unit, bed, or rental room?
- Can a room have multiple residents, an owner and a tenant, or one bill payer?
- Is ₹6,500 a sample combined amount, a default, or a selected pilot amount? What is the rent/maintenance split?
- What are the bill due date, grace period, late-fee, partial-payment, overpayment, arrears, adjustment, and rejection rules?
- Who can verify a payment claim?
- Does the caretaker record follow-up activities or only view pending bills?
- What optional visitor fields and retention rules are needed after the confirmed MVP register?
- Which complaint categories, statuses, assignment rules, reopen rules, and closure evidence are required?
- Which notification channel is mandatory for the pilot?
- Which languages and devices must be supported?
- What visitor, payment-proof, complaint, and audit data retention periods apply?
- Which AI provider and data-processing terms are acceptable?

### Decision-gate acceptance criteria

- Product owner signs off the first-release scope.
- The database status diagrams are accepted.
- The permission matrix is accepted.
- The pilot society supplies a sample room/resident/billing dataset without unnecessary personal data.
- Test accounts are defined for every role.
- A written decision exists for each rule that affects money, access, privacy, or visitor safety.

## 3. Implementation order at a glance

1. Foundation, environments, and quality gates.
2. Authentication, memberships, and tenant isolation.
3. Society, room, resident, and staff management.
4. Monthly bills, manual UPI claims, and caretaker collection view.
5. Complaints and caretaker operations.
6. Notices and in-app notifications.
7. Digital visitor register; optional real-time updates later.
8. Human-reviewed AI assistance.
9. Pilot hardening, migration, training, and adoption validation.

AI is intentionally after the core workflows. The platform must remain useful when AI is disabled or unavailable.

## 4. Phase 0 — Project foundation and quality baseline

### Goal

Set up a predictable MERN workspace, environments, shared conventions, and test automation before domain features are added.

### Work items

- Create separate client and server projects.
- Configure local, staging, and pilot environment variables.
- Configure MongoDB connection and safe startup/shutdown behavior.
- Add request IDs, structured logging, error handling, and health endpoints.
- Add formatting, linting, type-checking if TypeScript is chosen, and pre-commit checks.
- Establish API versioning and standard error responses.
- Create a basic CI pipeline that runs checks and tests.
- Define a safe seed dataset with fake users and societies.
- Document how to run the client, API, database, and test suite.

### Testing and acceptance criteria

- A new team member can start the client and server using the setup guide.
- The API returns a health response only when its required dependencies are available.
- Invalid environment configuration fails safely at startup.
- CI runs formatting/linting, unit tests, and a basic API health test.
- Logs include request IDs and do not expose secrets.
- Seed data contains at least two societies and no real personal data.

### Exit gate

No feature phase begins until the repository can be run and tested consistently by another team member.

## 5. Phase 1 — Authentication, memberships, and multi-society isolation

### Goal

Establish the security boundary before building business features.

### Work items

- Implement the approved login flow for registered mobile numbers.
- Implement session creation, expiry, logout, and rate limiting.
- Add users, societies, memberships, and invitations.
- Add role resolution for Super Admin, Society Admin, Caretaker, Security Guard, and Resident.
- Add society-context selection only from server-returned memberships.
- Add tenant-aware repository/service patterns.
- Add audit events for invite, login where appropriate, role changes, activation, and deactivation.
- Create basic role-aware navigation and an authenticated shell.

### Testing and acceptance criteria

- Registered and invited users can authenticate through the approved flow.
- Deactivated memberships cannot access society data.
- A resident can access only their active society membership.
- Society Admin A cannot read or mutate Society B records even when a B identifier is guessed or submitted.
- A caretaker cannot call resident-management or billing-configuration actions.
- A guard cannot read bills, payment proofs, or unrelated resident details.
- Super Admin support access is explicitly scoped and audited.
- Cross-tenant tests cover REST routes, files, background jobs, and socket handshake authorization.
- OTP/session logs never contain raw credentials.

### Exit gate

All subsequent features must use the tenant and authorization services from this phase. No feature may implement its own ad hoc society check.

## 6. Phase 2 — Society, rooms, residents, and staff

### Goal

Replace the initial paper/spreadsheet setup with an authoritative room and membership record.

### Work items

- Create and update society profile and basic settings.
- Create/import rooms.
- Invite residents by mobile number.
- Assign a resident to a room through an occupancy record.
- Support owner/tenant/occupant labels only after the pilot rule is confirmed.
- Add staff memberships for caretakers and guards.
- Deactivate a resident’s society access when they leave.
- Preserve ended occupancies and history.
- Add minimal admin search and filters.
- Add a safe import template or assisted data-entry path for the pilot.

### Testing and acceptance criteria

- An admin can create a room with a configurable billing profile.
- An admin can invite a resident and see pending/accepted/deactivated states.
- An accepted resident can see only their own permitted profile and room.
- Deactivation prevents login or society access without deleting historical records.
- A room label is unique within one society but may exist in another society.
- An ended occupancy remains available for historical bills and complaints.
- Staff role changes are audited.
- Invalid room/resident relationships are rejected with clear messages.

### Exit gate

The pilot society can be represented accurately without hard-coding the ₹6,500 amount or assuming an unconfirmed room structure.

## 7. Phase 3 — Monthly bills, manual UPI claims, and collections

### Goal

Replace registers and WhatsApp payment tracking with a visible, auditable room-wise collection workflow.

### Work items

- Configure rent and maintenance amounts according to the approved billing rule.
- Generate monthly bill drafts.
- Review and issue combined bills with separate line items.
- Show resident bill history and outstanding balance.
- Add due dates and derived overdue display.
- Allow residents to submit manual UPI claims with amount, date, reference, and approved proof.
- Add an admin review queue for submitted claims.
- Allow authorized reviewers to verify or reject claims with a reason.
- Add caretaker collection view.
- Add optional collection activity notes if approved.
- Add bill/payment audit history and export-ready queries.

### Testing and acceptance criteria

- A society can configure amounts per the accepted billing rule.
- One room receives the correct combined bill for a billing period.
- The system does not hard-code ₹6,500.
- Issued bills cannot be silently changed; corrections are auditable.
- A resident sees only their permitted bills.
- A payment claim remains pending until an authorized human reviews it.
- Verified claims update the bill’s payment status correctly.
- Rejected claims do not reduce the outstanding balance.
- Partial, duplicate, overpayment, and late-fee behavior is either implemented from an approved rule or explicitly blocked with a clear message.
- A caretaker can identify pending bills and, if enabled, record a follow-up.
- The product never labels manual UPI evidence as automatic bank verification.
- Concurrent bill generation cannot create unintended duplicate bills.

### Exit gate

One complete pilot billing cycle can be run from configuration through payment review without needing a parallel register for the same information.

## 8. Phase 4 — Complaints and caretaker operations

### Goal

Replace caretaker phone-call tracking with a visible queue, ownership, status, and history.

### Work items

- Let residents and caretakers create complaints.
- Add approved categories, descriptions, optional attachments, and room/common-area context.
- Add status transitions and assignment.
- Add caretaker queue with filters by status, age, assignee, and category.
- Add comments, resolution note, and status history.
- Notify the resident when meaningful status changes occur.
- Define and implement reopen behavior only if approved.
- Add a simple caretaker dashboard combining complaints and collections.

### Testing and acceptance criteria

- A resident can submit a complaint without calling the caretaker.
- The complaint has a society, creator, status, timestamp, and unique identifier.
- A caretaker can see and act on complaints for their society only.
- A complaint cannot disappear when resolved or closed.
- Invalid status transitions are rejected.
- Closure requires the approved resolution information.
- Resident views cannot expose another resident’s complaint or attachment.
- Assignment and status changes create an audit/event record.
- The caretaker can identify the next action without opening multiple unrelated screens.
- The pilot can compare complaints logged in SmartSociety with complaints still arriving by calls/WhatsApp.

### Exit gate

The team can demonstrate an end-to-end complaint from resident submission to caretaker resolution and resident-visible status.

## 9. Phase 5 — Notices and in-app notifications

### Goal

Organize notices that are currently shared through WhatsApp while preserving the original authoritative message.

### Work items

- Create draft, publish, archive, and target notices.
- Add in-app notice list and detail view.
- Add read/unread state.
- Add notifications for visitor, bill, complaint, and notice events as approved.
- Add a manual copy/share action for WhatsApp if useful.
- Clearly label manual sharing; do not build or imply WhatsApp API delivery.
- Add basic notification retry/failure visibility where a real channel is used.

### Testing and acceptance criteria

- Admin can publish a notice to the intended audience.
- Residents see only notices targeted to their society/room/role.
- Original notice content is available even if a summary is later produced.
- Read/unread state is saved for the correct user.
- Manual WhatsApp sharing does not claim delivery.
- Notifications are not sent across societies.
- Duplicate notification creation is prevented for retried events.
- The product can demonstrate that a resident found the notice without relying only on an external WhatsApp chat.

### Exit gate

The pilot can publish a notice in-app and verify audience visibility and read tracking.

## 10. Phase 6 — Digital visitor register

### Goal

Replace the paper visitor register with a fast, searchable digital entry flow.

### Work items

- Guard creates a visitor entry for a target flat/room.
- Validate permitted visitor fields and minimize data collection.
- Save visitor name, mobile number, arrival time, target flat/room number, guard, and status.
- Allow the visitor to proceed after the register entry; mandatory resident approval is not required.
- Add cancellation for incorrect entries.
- Do not record exit time in the MVP.
- Keep Socket.io optional and defer it unless live updates are shown to be valuable.
- Add guard-facing privacy masking.

### Testing and acceptance criteria

- A guard can create a visitor entry for their assigned society.
- The entry contains the confirmed MVP fields and is searchable by authorized staff.
- Mandatory resident approval is not required.
- A guard cannot create an entry for another society.
- Incorrect entries can be cancelled with an audit record.
- Duplicate clicks do not create duplicate visitor records or decisions.
- A guard cannot join another society’s socket room.
- Visitor data shown to a guard is limited to approved fields.
- Pending requests expire according to the confirmed timeout rule.
- Visitor decisions and gate actions are auditable.

### Exit gate

The guard can complete a visitor entry on an ordinary smartphone without requiring a resident response or real-time socket connection.

## 11. Phase 7 — Human-reviewed AI assistance

### Goal

Reduce administrative effort without making AI a prerequisite or an access/money authority.

### Work items

- Add an AI provider adapter and a feature flag.
- Add asynchronous job processing and retry limits.
- Persist complaint category/summary suggestions.
- Persist notice summary and action-extraction suggestions.
- Optionally add payment-proof OCR/consistency warnings after privacy review.
- Add review, edit, accept, and reject controls.
- Add prompt/model metadata and AI audit events.
- Add low-confidence and provider-failure fallback states.
- Add cost and latency monitoring.

### Testing and acceptance criteria

- The core complaint and notice workflow works with the AI feature flag off.
- An AI failure does not block complaint submission or notice publication.
- AI suggestions never directly change a final category, bill status, payment status, or visitor status.
- Only authorized users can review or accept suggestions.
- The original complaint/notice remains available.
- The system validates AI output before displaying it.
- Sensitive data sent to the provider matches the approved minimization rule.
- AI output is labeled as a suggestion.
- Staff can correct an incorrect category or summary.
- The team records acceptance, correction, low-confidence, latency, and cost metrics.

### Exit gate

The pilot demonstrates measurable time saved or improved consistency, not merely that an AI response appears on screen.

## 12. Phase 8 — Pilot hardening, data migration, and adoption validation

### Goal

Prepare one real pilot for safe use and learn whether residents, caretakers, guards, and admins will adopt the workflow.

### Work items

- Load a cleaned, approved pilot dataset.
- Verify every role with real workflow walkthroughs.
- Train the admin, caretaker, and guards.
- Add help text and a support/contact path.
- Run one billing cycle in parallel with the existing register only as a temporary reconciliation safeguard.
- Monitor errors, pending claims, complaints, visitor entries, and notification failures.
- Conduct privacy/access review.
- Test backups and restore.
- Run security regression and cross-tenant tests.
- Collect resident and staff feedback after the demonstration and after the first complete cycle.
- Decide which features are actually used before expanding scope.

### Testing and acceptance criteria

- The pilot society’s records are correct after import and can be exported.
- All staff have working accounts with least-privilege roles.
- At least two society datasets are used in isolation/security tests.
- A backup restore has been demonstrated.
- Critical flows have browser acceptance tests.
- No unresolved critical cross-tenant, authentication, payment-status, or visitor-approval defect remains.
- Support can identify failed notifications and stuck AI jobs.
- The team has adoption evidence from the working MVP demonstration and one operating cycle.

## 13. Cross-cutting testing strategy

### Unit tests

Cover:

- money calculations and integer minor units;
- bill-period and due-date logic;
- allowed status transitions;
- permission checks;
- tenant-scope resolution;
- notification targeting;
- AI response validation;
- privacy masking.

### API integration tests

Cover:

- authentication/session lifecycle;
- invitation acceptance and deactivation;
- society-scoped queries;
- room/occupancy history;
- bill generation and idempotency;
- payment claim review;
- complaint assignment/status changes;
- notice targeting;
- visitor-entry actor and tenant validation;
- file authorization;
- audit event creation.

### Security tests

At minimum:

- guessed IDs across societies;
- body/query/path society ID tampering;
- cross-tenant file download;
- cross-tenant export;
- unauthorized socket room joining;
- role escalation through request payloads;
- deactivated user tokens;
- OTP abuse and rate limits;
- malformed uploads;
- injection and unsafe rich text;
- sensitive data in logs.

### Browser acceptance tests

Automate:

1. resident login and bill view;
2. resident payment-claim submission;
3. admin payment review;
4. caretaker collection/complaint queue;
5. resident complaint submission and status view;
6. admin notice publication and resident read;
7. guard visitor creation and authorized visitor-register visibility;
8. deactivated resident access denial.

### Manual usability tests

Observe:

- a caretaker using the daily queue;
- a guard recording a visitor under time pressure;
- a resident on a small mobile screen;
- an admin correcting a bill or rejecting a payment claim;
- a user recovering after a lost connection.

## 14. Release gates

### Internal alpha

- Phases 0–3 complete.
- Fake/safe data only.
- Multi-tenant security tests pass.
- Billing and manual payment states are clear.

### Pilot candidate

- Phases 0–6 complete.
- Complaints, notices, billing, collections, and the digital visitor register work end to end.
- AI may remain disabled.
- Backup, logging, support, and rollback processes exist.

### Pilot release

- Privacy and security review completed for collected data.
- Real provider credentials are approved and isolated.
- Admin, caretaker, and guard training completed.
- Data import reconciled.
- Critical acceptance tests pass.
- Open business rules are recorded with owner and decision date.

### AI-enabled pilot

- Phase 7 privacy/provider approval complete.
- AI failure fallback tested.
- Human review controls tested.
- AI metrics and spending limits active.

## 15. Pilot measurement plan

These are measures to collect, not arbitrary success thresholds:

- resident invitation-to-activation rate;
- time to configure rooms and residents;
- time to generate and issue a monthly bill;
- percentage of payment claims reviewed within the society’s desired timeframe;
- average payment delay from due date, with no automatic penalty assumption;
- number of payments still tracked only in registers/WhatsApp;
- number of complaints reported outside SmartSociety;
- complaint acknowledgement and closure time;
- visitor-entry completion time and missing-field/error rate;
- notice view/read rate;
- caretaker and guard task completion without assistance;
- weekly time spent on collections, complaints, and visitor handling;
- AI suggestion acceptance and correction rates;
- willingness to pay after demonstration and after one complete operating cycle.

The product owner should decide which measures are binding for the pilot after observing the baseline.

## 16. Deferred scope

Do not add these to the MVP without a new product decision:

- automatic UPI verification or payment gateway reconciliation;
- WhatsApp Business/API delivery;
- biometric or face-recognition access;
- RFID, boom barriers, smart locks, or specialized guard hardware;
- full accounting ledger, GST/TDS, payroll, procurement, or vendor marketplace;
- amenities/events/rewards;
- resident advertising;
- predictive resident or tenant risk scores;
- AI decisions that restrict access or essential services;
- complex rental agreement/deposit/legal workflows;
- multi-building portfolio analytics beyond what the pilot requires.

## 17. Roadmap assumptions and unresolved ownership

### Assumptions

1. A small initial pilot has approximately 20–150 units.
2. The first product is a responsive web app/PWA.
3. A modular monolith is sufficient for the pilot.
4. Manual UPI claims and human review are acceptable for the first release.
5. Residents, caretakers, guards, and admins can use smartphones and mobile data.
6. The pilot decision-maker will provide or approve room and resident data.
7. Adoption will be judged after a working MVP demonstration and operating cycle.

### Unresolved decisions

- Product owner for each business rule.
- Authentication provider and notification channels.
- Bill and payment rules, including late payments observed at two to three days.
- Who can verify payments.
- Whether follow-up activities are required in the first release.
- Visitor timeout, override, fields, and retention.
- Complaint SLA, escalation, reopen, and closure rules.
- Required languages and offline behavior.
- AI provider, data-processing terms, budget, and retention.
- Support, backup, incident response, and production privacy ownership.

Every unresolved decision should be tracked with:

- decision statement;
- responsible owner;
- affected collections/API/UI;
- due date;
- final choice and rationale;
- test or acceptance criteria.

## 18. Recommended implementation outcome

The first implementation should be considered complete only when a small society can:

1. invite and deactivate residents safely;
2. manage rooms and configurable amounts;
3. issue combined monthly rent and maintenance bills;
4. record and manually review UPI payment claims;
5. give a caretaker one clear collection and complaint queue;
6. replace caretaker-only complaint calls with trackable tickets;
7. publish notices without claiming automated WhatsApp delivery;
8. let a guard create a complete digital visitor entry without requiring resident approval;
9. operate when AI is disabled;
10. demonstrate that each society’s data remains isolated.

That outcome is the MVP. Additional feature breadth should wait until real pilot usage proves which workflows matter.
