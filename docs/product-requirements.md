# SmartSociety — Product Requirements Document

**Product:** SmartSociety – AI-powered Multi-Society Management Platform  
**Document status:** Initial product requirements  
**Scope:** MVP definition and future direction  
**Date:** 9 December 2026

## 1. Product summary

SmartSociety is a multi-tenant platform for independently managed residential societies. Each registered society gets its own isolated workspace for resident access, room records, visitor handling, complaints, notices, monthly rent and maintenance billing, payment tracking, and caretaker operations.

The platform must support five roles:

1. **Super Admin** — manages the overall SmartSociety platform and registered societies.
2. **Society Admin** — manages one society’s rooms, residents, staff, bills, notices, and settings.
3. **Security Guard** — records visitor details at the gate through the digital visitor register.
4. **Caretaker** — handles complaints and tracks pending rent/maintenance collections.
5. **Resident** — logs in with a registered mobile number and uses services for their society.

SmartSociety must be an operational system, not only a communication app. Every important action should have an accountable actor, a society scope, a visible status, and an audit trail.

## 2. Product goal

Build one platform where multiple residential societies can independently manage their residents, visitors, complaints, notices, rent, and maintenance without exposing data between societies.

The MVP should replace or organize these known current processes:

- Residents log in using their registered mobile number.
- Admins create or invite resident accounts.
- Admins deactivate access when a resident leaves.
- Visitors are handled by security guards.
- Complaints are currently reported by calling the caretaker.
- Notices are currently shared through WhatsApp.
- Payments currently happen through UPI.
- Caretakers need visibility into pending rent and maintenance collections.

## 3. Product principles

- **Tenant isolation first:** a user must only see records belonging to a society they are authorized to access.
- **Human-verifiable money records:** the platform may record UPI payments and evidence, but must not claim automatic payment verification without a real payment integration.
- **Human-controlled AI:** AI may suggest a complaint category or summarize a notice, but an authorized human can review or override the result.
- **Explicit state:** pending, approved, rejected, resolved, verified, deactivated, and similar states must be visible.
- **Simple for gate and caretaker workflows:** guard and caretaker screens should minimize typing and unnecessary navigation.
- **Configurable by society:** amounts, room records, complaint categories, notice preferences, and staff assignments must not be hard-coded for the pilot society.
- **No implied integrations:** WhatsApp sharing and UPI recording are manual workflows unless a real API or payment provider is connected and verified.

## 4. Goals and non-goals

### Goals for the MVP

- Onboard multiple societies under one SmartSociety platform.
- Enforce role-based access and society-level data isolation.
- Allow Society Admins to create rooms, invite residents, manage staff, and deactivate access.
- Allow residents to log in with their registered mobile number.
- Allow guards to record visitor details through a digital visitor register without mandatory resident approval.
- Allow residents and staff to create, assign, update, and track complaints.
- Allow Society Admins to publish notices and residents to read them.
- Generate configurable combined monthly rent + maintenance bills.
- Record UPI payment claims and allow authorized manual verification.
- Give caretakers a clear pending-collection view.
- Add AI-assisted complaint categorization and notice summarization with human review.
- Preserve audit records for administrative and financial actions.

### Explicit non-goals for the MVP

- No automatic UPI payment verification without a payment-provider integration, webhook, or other verified source of truth.
- No automatic WhatsApp message delivery without an approved WhatsApp Business/API integration.
- No automatic visitor access based only on AI or an unverified resident response.
- No cross-society resident directory or social feed.
- No accounting, tax, payroll, or legal compliance system beyond the described rent/maintenance tracking.
- No biometric identification, facial recognition, or vehicle-number recognition unless separately approved and specified.
- No claim that AI decisions are final or legally authoritative.

## 5. Assumptions and unanswered questions

Unknown business rules must be resolved before they become implementation commitments.

### Working assumptions for requirements planning

These are provisional assumptions for designing the MVP and must be confirmed:

- **Authentication:** mobile-number login will likely use an OTP or another secure mobile verification method. The exact mechanism and provider are not yet specified.
- **Resident identity:** a platform account and a society membership should be separate concepts so one person can potentially be associated with more than one society later. Whether that is allowed in the MVP is unanswered.
- **Billing unit:** bills are attached to a room. The term “room” may represent a flat, unit, rented room, or another society-defined accommodation unit; the domain terminology must be confirmed.
- **Payment evidence:** a resident may submit a UPI reference number and optionally an image or other proof for manual review. The required evidence is not yet defined.
- **Notice delivery:** the MVP will provide in-app notices. A user may manually share a notice through WhatsApp; this is not an automated WhatsApp integration.
- **AI review:** AI output is a suggestion that can be edited or rejected by a user with permission.

### Open questions

1. Is a resident login OTP-based, password-based, or both? Which SMS/OTP provider is approved?
2. Can one mobile number belong to multiple societies, or must it be unique across the platform?
3. Can a room have multiple residents, an owner and tenant, or both? Who is responsible for the bill?
4. What exactly does “room” mean in each pilot society: flat, unit, bed, or rental room?
5. Are rent and maintenance amounts configured per society, room, resident, occupancy type, or billing period?
6. Is the pilot amount of **₹6,500 per month** a combined default, an example, or a fixed amount for selected rooms? Is the split between rent and maintenance known?
7. Are due dates, grace periods, late fees, discounts, arrears, credits, partial payments, and adjustments required in the MVP?
8. Can a resident submit more than one payment claim for one bill? How are overpayments handled?
9. Who can verify a UPI payment: Society Admin only, Caretaker, or another designated role?
10. Is caretaker collection tracking only a dashboard of pending bills, or must the caretaker record an interaction, reminder, or collection attempt?
11. Can guards see resident phone numbers, or should the platform provide only the target room and limited visitor context?
12. Is optional resident approval for selected visitor types needed after the MVP? The MVP does not require resident approval.
13. Are visitor pre-registrations, delivery visitors, recurring staff, vehicles, and emergency visitors in scope for MVP?
14. What complaint categories, priorities, assignment rules, SLAs, escalation rules, and closure conditions does each society use?
15. Who may close a complaint, and can a resident reopen a complaint after closure?
16. Which notification channels are required besides in-app notifications: SMS, email, push notification, or manual WhatsApp sharing?
17. Are notices targeted to all residents, rooms, blocks, staff, or custom groups? Are acknowledgements required?
18. Which languages are required at launch?
19. What data retention period applies to visitor logs, resident records, payment evidence, complaints, and audit logs?
20. What support access should Super Admin have to society data, and must sensitive fields be masked by default?
21. Are society subscriptions, plans, trial periods, invoices, and platform billing part of the Super Admin scope now or later?
22. Which privacy and data-protection review is required before storing identity, visitor, payment, and resident-contact information in production?

## 6. Users and role permissions

Permissions must be checked on the server for every request. The UI must not be treated as the security boundary.

### Permission model

Every protected action should be authorized using:

1. authenticated user identity;
2. active role or membership;
3. target society scope;
4. object-level relationship, where applicable; and
5. action permission.

### Super Admin

**Scope:** the SmartSociety platform and all registered societies.

**Can:**

- Create, approve, suspend, reactivate, and archive society records.
- View platform-level society status and operational summaries.
- Assign or remove Society Admin access.
- Manage platform configuration, feature flags, and support access.
- View platform audit events and security events.
- Assist a society only through an explicitly logged support-access mechanism.

**Cannot by default:**

- Act as an unlogged-in or invisible Society Admin.
- Change resident financial records without an audit event.
- Read more resident personal data than needed for an approved support task.

### Society Admin

**Scope:** exactly one society unless a separately authorized multi-society assignment is introduced.

**Can:**

- Configure society profile and settings.
- Create, edit, deactivate, and organize rooms.
- Create or invite resident accounts and assign them to rooms.
- Deactivate a resident’s society access when the resident leaves.
- Add, assign, deactivate, and manage society staff such as guards and caretakers.
- Configure rent and maintenance amounts within the approved billing model.
- Generate, correct, publish, and review monthly bills.
- Review and manually verify or reject UPI payment claims.
- Publish, edit, archive, and target notices.
- View and manage society complaints.
- View visitor logs and configure visitor-related settings.
- Review AI suggestions and override them.
- View society-level audit logs appropriate to administration.

**Cannot:**

- View or edit another society’s data.
- Permanently erase financial or audit records through a normal UI action.
- Claim automatic payment verification where no payment integration exists.

### Security Guard

**Scope:** assigned society and assigned guard function.

**Can:**

- Record a visitor entry with the minimum required details.
- Record the target flat/room number using permitted lookup fields.
- Mark the visitor record as recorded or entered according to the MVP workflow.
- View recent visitor entries relevant to the current gate/shift.

**Cannot:**

- View society-wide resident financial data, bills, payment proofs, or complaint details unless explicitly required.
- Edit resident profile data or deactivate accounts.
- Approve or reject a visitor on behalf of a resident.
- Access another society.

### Caretaker

**Scope:** assigned society and assigned operational functions.

**Can:**

- View, assign, update, and resolve complaints according to society rules.
- View pending rent and maintenance collections.
- Record collection follow-ups or collection activity if that feature is approved.
- View payment claims relevant to collection work, subject to privacy rules.
- Publish or draft notices only if explicitly granted that permission by the Society Admin.
- Review AI complaint categories and correct them.

**Cannot by default:**

- Change bill amounts or billing configuration.
- Verify payments unless explicitly authorized.
- Manage user roles, resident access, or society settings.
- View unrelated personal data.

### Resident

**Scope:** the resident’s active society membership, assigned room(s), and permitted shared society information.

**Can:**

- Log in using the registered mobile number.
- View and update permitted profile information.
- View their room assignment and current bills.
- Submit a UPI payment claim and view payment status.
- View notices and notifications targeted to them or their society.
- Register complaints, view their status, add permitted updates, and receive closure information.
- View permitted visitor history if that view is enabled for the society.
- View their own relevant visitor history.

**Cannot:**

- View another resident’s personal, payment, or complaint information.
- Change room or billing configuration.
- Verify another resident’s payment.
- Manage staff, roles, or society settings.

## 7. Functional requirements

### 7.1 Authentication and account lifecycle

**AUTH-01** — The system must authenticate a resident using the mobile number registered by a Society Admin or invited through the approved onboarding flow.

**AUTH-02** — The system must prevent an unregistered or deactivated resident from accessing protected society services.

**AUTH-03** — The system must support separate role assignments for Super Admin, Society Admin, Security Guard, Caretaker, and Resident.

**AUTH-04** — Society Admins must be able to create or invite resident accounts. An invite must have a visible status such as pending, accepted, expired, cancelled, or deactivated.

**AUTH-05** — Society Admins must be able to deactivate a resident’s society access when the resident leaves. Deactivation must not silently delete historical bills, payment records, complaints, visitor records, or audit logs.

**AUTH-06** — The system must support session expiry, logout, rate limiting, failed-login protection, and recovery according to the selected authentication method.

**AUTH-07** — The system must record authentication and account-lifecycle events such as invite, login, logout where appropriate, role change, activation, and deactivation.

### 7.2 Multi-society management and isolation

**TENANT-01** — Super Admin can manage registered societies; society-scoped roles can access only their assigned society.

**TENANT-02** — Every society-owned record must carry an authoritative `society_id` or equivalent tenant key.

**TENANT-03** — The API must derive or verify tenant scope from the authenticated membership, not trust a society ID supplied by the browser.

**TENANT-04** — Database queries, background jobs, exports, search, notifications, file access, and audit views must enforce tenant scope.

**TENANT-05** — Unique constraints must be intentionally scoped. For example, room numbers may be unique within a society without being globally unique.

**TENANT-06** — Cross-tenant access attempts must be denied, logged, and testable through automated authorization tests.

**TENANT-07** — Uploaded files such as payment proof or visitor images must use tenant-aware access controls and non-guessable object paths.

### 7.3 Society, room, resident, and staff management

**SOC-01** — Super Admin must be able to register a society with name, address, status, primary Society Admin, and configurable metadata approved for MVP.

**SOC-02** — Society Admin must be able to create, edit, deactivate, and list rooms within their society.

**SOC-03** — Room records must support configurable billing information rather than assuming the pilot amount applies universally.

**SOC-04** — Society Admin must be able to associate a resident with a room and record membership status.

**SOC-05** — The system must preserve historical room and resident relationships required to explain past bills and payments.

**SOC-06** — Society Admin must be able to add and deactivate guards and caretakers and assign them to a society.

**SOC-07** — The UI must make active, invited, suspended, and deactivated states distinguishable.

### 7.4 Digital visitor register

**VIS-01** — A Security Guard must be able to create a visitor entry for a target flat/room.

**VIS-02** — The MVP visitor entry must include visitor name, visitor mobile number, arrival time, target flat/room number, guard, society, and status. Purpose, vehicle number, image, and intended resident name remain optional pending confirmation.

**VIS-03** — The system must save the visitor record before the guard allows the visitor to proceed.

**VIS-04** — Mandatory resident approval is not required for the MVP. The system must not block the guard workflow because the resident is unavailable.

**VIS-05** — The system must record which guard created the entry and when it was created.

**VIS-06** — The MVP should support the states RECORDED, ENTERED, and CANCELLED. EXITED may be added later because the current society does not record visitor exit time.

**VIS-07** — Visitor entries must be visible only to authorized society users and must remain auditable.

**VIS-08** — Visitor logs must be retained and visible only to authorized users. The retention period is an open question.

### 7.5 Complaint registration and tracking

**CMP-01** — Residents must be able to create a complaint for their society with a description, category, and optional permitted attachment.

**CMP-02** — The system must support configurable complaint categories per society or a clearly defined platform category set.

**CMP-03** — Every complaint must have a unique identifier, creator, society, created time, current status, and audit history.

**CMP-04** — The initial status and allowed transitions must be defined by product rules. A proposed starting set is submitted, acknowledged, assigned, in progress, resolved, closed, rejected, and reopened; this is an assumption pending confirmation.

**CMP-05** — Residents must be able to view complaints they created and their current status.

**CMP-06** — Caretakers and authorized Society Admins must be able to assign, update, comment on, resolve, or close complaints according to permissions.

**CMP-07** — The system must not allow a complaint to disappear when closed. Closure reason, actor, time, and relevant evidence must remain auditable.

**CMP-08** — If reopening is approved, the resident must be able to request reopening with a reason and optional evidence. The final reopen rule is an open question.

**CMP-09** — AI may suggest a category and summary. A human must be able to edit or override the suggestion, and the final category must record whether it was AI-suggested or human-confirmed.

**CMP-10** — Complaint notifications must follow the channels approved for the MVP. No WhatsApp delivery may be represented unless an actual API integration exists.

### 7.6 Notice board and notifications

**NOTICE-01** — Society Admin must be able to create, edit, publish, archive, and target notices.

**NOTICE-02** — Notices must show author, society, publication time, visibility/target, and current status.

**NOTICE-03** — Residents must be able to view notices targeted to their society, room, group, or role where such targeting is configured.

**NOTICE-04** — The system should support read/unread state. Read acknowledgement is optional until the business rule is confirmed.

**NOTICE-05** — AI may produce a concise notice summary and optionally extract dates, locations, or actions. The original notice must remain visible, and the summary must be labelled as AI-generated until reviewed.

**NOTICE-06** — MVP WhatsApp behavior is limited to manual copy/share or a visible instruction to use the existing society process. Automated WhatsApp messaging is future scope unless an approved API is connected.

### 7.7 Combined monthly rent + maintenance billing

**BILL-01** — Society Admin must be able to configure billing amounts for the society and/or individual rooms according to the confirmed billing model.

**BILL-02** — The system must support a combined monthly bill with separate line items for rent and maintenance, even when the resident sees one payable total.

**BILL-03** — The initial pilot may use a combined amount of **₹6,500**, but this must be stored as configurable data and must not be hard-coded.

**BILL-04** — A generated bill must snapshot the applicable line items and amounts for that period so later configuration changes do not rewrite financial history.

**BILL-05** — A bill must have a period, resident/room responsibility, line items, total, status, creation actor, and audit history.

**BILL-06** — Due date, late fee, partial-payment, arrears, discount, adjustment, and credit behavior must remain disabled or explicitly marked as not supported until business rules are confirmed.

**BILL-07** — Bill corrections must create an auditable revision or adjustment rather than silently overwriting a published bill.

### 7.8 UPI payment tracking and manual verification

**PAY-01** — Residents must be able to submit a payment claim against a bill using the UPI workflow approved by the society.

**PAY-02** — A payment claim should support an amount, payment date, UPI reference/UTR if available, payer note, and optional proof attachment; the final required fields are an open question.

**PAY-03** — Payment states must distinguish at least pending manual review, verified, rejected, and cancelled if those states are approved.

**PAY-04** — Authorized staff must be able to review a payment claim, record a verification decision, add an internal note, and see who made the decision.

**PAY-05** — The system must not mark a payment verified solely because a resident entered a UPI reference or uploaded an image.

**PAY-06** — The product must not claim automatic UPI verification unless a real payment integration, bank/provider confirmation, or verified reconciliation process is implemented and tested.

**PAY-07** — Residents must be able to see the status of their own payment claims and the bill balance represented by the product’s configured rules.

### 7.9 Caretaker collection tracking

**COLLECT-01** — Caretakers must be able to view pending rent and maintenance bills for their assigned society, subject to privacy rules.

**COLLECT-02** — The view must support filtering by billing period, room, resident, and payment status only if those filters are approved.

**COLLECT-03** — If collection activity is in scope, the caretaker must be able to record a follow-up or collection note without changing the payment verification status.

**COLLECT-04** — A caretaker must not be able to verify a payment unless explicitly granted that permission.

**COLLECT-05** — Collection dashboards must distinguish unpaid, payment claimed/pending review, verified, rejected, and other confirmed states.

### 7.10 AI assistance

**AI-01** — AI complaint categorization must accept the available complaint text and attachments, return a suggested category and confidence or uncertainty indicator, and never silently submit or close a complaint.

**AI-02** — AI notice summarization must preserve the original notice, identify the summary as generated, and allow an authorized publisher to edit or reject it.

**AI-03** — AI processing must be logged with model/service version, input record, output, timestamp, and reviewer decision where practical.

**AI-04** — The product must define handling for low-confidence, unsafe, irrelevant, or personally sensitive content before enabling AI in production.

**AI-05** — Sensitive resident, visitor, and payment information must not be sent to an external AI provider unless the provider, contract, data handling, and user disclosure are approved.

**AI-06** — Future AI features such as duplicate complaint detection, visitor anomaly detection, payment anomaly detection, or predictive collection risk are not MVP requirements.

### 7.11 Auditability and administration

**AUDIT-01** — The system must record security-sensitive and business-critical actions, including role changes, resident deactivation, bill publication/correction, payment verification, complaint closure, notice publication, and visitor-register actions.

**AUDIT-02** — Audit records must include actor, society scope, action, target record, timestamp, and relevant before/after or reason information where appropriate.

**AUDIT-03** — Normal users must not be able to edit or delete audit records.

**AUDIT-04** — Exports must be permission-controlled, scoped to the society, and logged.

## 8. Important user workflows

### Workflow A — Society onboarding

1. Super Admin creates or approves a society.
2. Super Admin assigns the initial Society Admin.
3. Society Admin completes society profile and confirms the room/billing model.
4. Society Admin creates rooms and adds staff.
5. Society Admin imports or invites residents.
6. The society becomes operational only after required setup is complete.

**Open question:** whether society approval, subscription, or verification is required before activation.

### Workflow B — Resident invitation and deactivation

1. Society Admin creates a resident record or sends an invite to the registered mobile number.
2. The resident completes the approved authentication setup.
3. The resident is assigned to a room and receives society access.
4. When the resident leaves, Society Admin deactivates the society membership.
5. The resident can no longer log in to that society’s protected services.
6. Historical bills, payments, complaints, visitor records, and audit events remain available to authorized society users.

### Workflow C — Digital visitor register at the gate

1. Guard asks for the visitor's name, mobile number, arrival time, and target flat/room number.
2. Guard records those details in the digital visitor register.
3. System saves an auditable visitor entry for the society and gate workflow.
4. Guard allows the visitor to proceed; mandatory resident approval is not required.
5. Exit time is not recorded in the MVP because the current society does not record it.

### Workflow D — Complaint lifecycle

1. Resident submits a complaint with description, category, and optional attachment.
2. AI suggests a category or summary, if enabled.
3. Resident or authorized staff confirms or edits the category.
4. Caretaker or Society Admin acknowledges and assigns the complaint.
5. Staff updates progress and adds relevant notes.
6. Staff marks the complaint resolved with a resolution note or evidence where required.
7. The resident receives the resolution status.
8. The system closes the complaint only according to confirmed society rules; otherwise it remains resolvable/reopenable according to the approved workflow.

### Workflow E — Monthly bill generation and payment claim

1. Society Admin confirms configurable rent and maintenance amounts.
2. System generates a combined monthly bill for each applicable room/resident.
3. Resident views the bill and pays through the society’s existing UPI process outside the platform.
4. Resident submits a payment claim with the approved reference/evidence.
5. Authorized staff reviews the claim manually.
6. Staff marks it verified or rejected with an audit record.
7. The resident sees the updated payment status.
8. Caretaker sees the remaining pending collection workload.

### Workflow F — Notice publication

1. Society Admin writes or uploads a notice.
2. AI may generate a draft summary.
3. Admin reviews and edits the original notice and summary.
4. Admin publishes it to the selected society audience.
5. Residents view the original notice and summary in-app.
6. Admin may manually share the notice through WhatsApp; no automated WhatsApp delivery is implied.

## 9. MVP scope versus future scope

### MVP

- Platform and society records.
- Super Admin and Society Admin management.
- Role-based authentication and society membership.
- Resident invitation, mobile-number login, activation, and deactivation.
- Room and resident management.
- Digital guard visitor register without mandatory resident approval.
- Resident complaints, caretaker/admin handling, status tracking, and audit history.
- Society notice board and in-app notifications.
- Configurable combined monthly rent + maintenance bills.
- UPI payment claims with manual verification.
- Caretaker pending-collection view.
- AI complaint categorization with human confirmation.
- AI notice summarization with human review.
- Tenant isolation, audit logging, access-controlled files, and basic operational monitoring.

### Future features

- Real UPI/payment-provider integration and automated reconciliation.
- WhatsApp Business/API integration with template, consent, delivery, and failure tracking.
- SMS, email, and push-notification provider integrations.
- Visitor pre-registration, recurring visitors, delivery workflows, vehicle records, and emergency access rules.
- Advanced resident/owner/tenant/roommate relationships.
- Configurable late fees, arrears, partial payments, discounts, credits, refunds, and accounting exports.
- Complaint SLAs, escalation workflows, duplicate detection, locality heatmaps, and analytics.
- Independent before/after complaint verification.
- Voice-first and multilingual assistance.
- Society subscription, plans, trials, and platform billing.
- Mobile applications or installable PWA enhancements after validating the responsive web MVP.
- Integrations with accounting, access-control, gate hardware, and external identity/payment systems.

## 10. Suggested MERN architecture

### Recommended high-level structure

- **Frontend:** React with a responsive, role-aware web interface. Consider PWA behavior for guards and caretakers after validating device and connectivity needs.
- **API:** Node.js with Express, organized by domain modules such as auth, societies, residents, visitors, complaints, notices, billing, payments, collections, and AI.
- **Database:** MongoDB with explicit tenant keys, schema validation, indexes, and transaction use for financial/state changes that require atomicity.
- **Authentication:** a secure mobile-number authentication provider or self-managed OTP service selected after the authentication question is answered. Store verified identity state and session metadata securely.
- **Authorization:** centralized server-side RBAC plus society-membership and object-level checks. Do not duplicate authorization logic only in React.
- **File storage:** private object storage for payment proofs, complaint attachments, and future visitor media. Serve through short-lived authorized URLs rather than public file links.
- **Background processing:** a worker/queue for notifications, AI categorization/summarization, reminder jobs, report generation, and file processing. The exact queue technology is an implementation choice.
- **Notifications:** an internal notification service with provider adapters. The MVP can support in-app notifications first; SMS, email, push, and WhatsApp adapters should be separate integrations.
- **Audit and observability:** structured audit events, application logs, error tracking, security alerts, and operational dashboards.
- **Deployment:** separate development, staging, and production environments with isolated secrets and databases.

### Domain boundaries

1. Identity and access
2. Platform and society administration
3. Rooms, memberships, and staff
4. Visitor operations
5. Complaints
6. Notices and notifications
7. Billing and payment claims
8. Caretaker collections
9. AI assistance
10. Audit, files, and reporting

The initial system can be a modular monolith with clear domain boundaries. Separate services should be introduced only when scale, security, or operational ownership justifies them.

## 11. Initial database entities

The following is an initial domain model, not an implementation schema. Every society-owned entity should include a tenant key and appropriate timestamps.

### Platform and identity

**UserAccount**

- `_id`
- normalized mobile number
- display name
- account status
- authentication/provider identifiers
- last login metadata
- created/updated timestamps

**Society**

- `_id`
- name, address, contact details
- status: pending, active, suspended, archived
- configuration references
- assigned administrative memberships
- created/updated timestamps

**SocietyMembership**

- `_id`
- `society_id`
- `user_id`
- role
- membership status
- room references or resident profile reference where applicable
- invitation and activation metadata
- created/updated timestamps

**Invitation**

- `_id`
- `society_id`
- invited mobile number
- intended role
- intended room, if relevant
- token/provider reference stored safely
- status and expiry
- created/accepted/cancelled timestamps

### Society operations

**Room**

- `_id`
- `society_id`
- society-defined room/unit identifier
- status
- billing configuration reference or current configuration
- historical assignment references

**ResidentProfile**

- `_id`
- `society_id`
- `user_id`
- room/membership references
- resident status
- approved profile fields
- activation/deactivation metadata

**StaffProfile**

- `_id`
- `society_id`
- `user_id`
- staff role: guard or caretaker
- assignment/status metadata

### Visitor management

**VisitorEntry**

- `_id`
- `society_id`
- target room/flat reference
- visitor name and mobile number
- arrival time
- MVP status: recorded, entered, or cancelled
- optional purpose or other metadata only after approval
- exit timestamp only as a future field; the current society does not record visitor exit time
- created by guard and action audit references

### Complaints and notices

**Complaint**

- `_id`
- `society_id`
- creator and resident references
- room reference where needed
- category and human-confirmed category
- description
- attachment references
- status, assignment, resolution data
- AI suggestion reference
- created/updated/closed timestamps

**ComplaintComment**

- `_id`
- `society_id`
- `complaint_id`
- author
- comment text and permitted attachments
- visibility/type if internal notes are supported
- timestamps

**Notice**

- `_id`
- `society_id`
- title and original content
- optional attachments
- audience/target rules
- AI summary and review state
- publication/archive metadata

**Notification**

- `_id`
- `society_id` where applicable
- recipient
- event/type
- channel
- delivery/read status
- provider reference where applicable
- timestamps

### Billing and collections

**BillingConfiguration**

- `_id`
- `society_id`
- scope: society, room, or another confirmed level
- rent amount
- maintenance amount
- effective period
- configuration status
- created/approved by

**Bill**

- `_id`
- `society_id`
- billing period
- room/responsible resident reference
- immutable or versioned line-item snapshot
- total and current status
- due-date fields only if approved
- generated/published/corrected metadata

**PaymentClaim**

- `_id`
- `society_id`
- `bill_id`
- payer/resident reference
- claimed amount
- payment date
- UPI reference/UTR
- proof-file reference
- status: pending review, verified, rejected, or confirmed alternatives
- reviewer, decision, reason, and timestamps

**CollectionActivity**

- `_id`
- `society_id`
- `bill_id` or resident reference
- caretaker reference
- activity type and note
- created timestamp

### AI, files, and audit

**AIProcessingResult**

- `_id`
- `society_id` where applicable
- source entity/type
- task type: complaint categorization or notice summarization
- provider/model version
- output and confidence/uncertainty
- human review/override
- timestamps

**FileAsset**

- `_id`
- `society_id`
- owner/entity reference
- private storage key
- content type and size
- malware/processing status
- retention/deletion metadata

**AuditLog**

- `_id`
- `society_id` where applicable
- actor and role
- action
- target entity and target ID
- before/after summary or reason
- request/security metadata appropriate for privacy
- timestamp

## 12. Privacy, security, and data isolation requirements

### Access control

- Enforce authentication for every protected resident, staff, admin, billing, visitor, complaint, and notice action.
- Enforce authorization on the server at route, service, query, and object levels.
- Scope all society-owned queries by the authenticated membership’s society.
- Use least privilege for guards and caretakers; do not expose financial or personal information unnecessarily.
- Require re-authentication or an equivalent stronger check for sensitive administrative actions if the selected authentication system supports it.

### Personal and sensitive data

- Collect only the visitor, resident, payment, and complaint data needed for a defined purpose.
- Mask mobile numbers and payment references where full display is not necessary.
- Do not expose resident directories to other residents unless a separate, explicit directory rule is approved.
- Restrict payment proof and visitor media to authorized roles.
- Record consent, notice, or disclosure requirements as part of the final privacy review.
- Define retention and deletion behavior for resident exits, visitor logs, payment evidence, complaints, and audit records before production.

### Data protection

- Encrypt data in transit and protect secrets outside the source repository.
- Use encryption at rest where supported by the chosen database and storage providers.
- Store file assets privately and use expiring authorized URLs.
- Validate file type, size, content, and malware status before making attachments available.
- Normalize and protect mobile numbers and UPI references.
- Apply rate limits to login, invitation, visitor requests, complaint creation, and payment-claim submission.
- Use secure session handling, CSRF protection where applicable, input validation, output encoding, and secure headers.

### Tenant isolation validation

- Add automated tests for every role accessing another society’s records.
- Test direct-object access, list endpoints, search, exports, downloads, notifications, background jobs, and admin support flows.
- Ensure cached data, search indexes, logs, and analytics do not accidentally mix societies.
- Treat a tenant-isolation failure as a release-blocking security defect.

### Audit and incident response

- Audit role changes, resident deactivation, visitor decisions, complaint state changes, bill changes, payment verification, notice publication, exports, and support access.
- Keep audit data append-only for normal users.
- Alert on repeated failed logins, unusual cross-tenant access attempts, abnormal exports, and unauthorized file access.
- Define a process for security incidents, account recovery, data correction, and notification to affected parties where required.

## 13. Non-functional requirements

- **Usability:** guard and caretaker workflows should be usable on common mobile screens with clear, large actions and minimal typing.
- **Accessibility:** support readable contrast, labels, keyboard navigation where applicable, and error messages that explain how to recover.
- **Reliability:** important bill, payment, visitor, and complaint state changes must be durable and auditable.
- **Performance:** common list, login, visitor entry, bill, and complaint actions should be measured in staging and monitored in production; exact targets remain to be agreed.
- **Scalability:** the tenant model must support adding societies without changing application logic or copying databases manually.
- **Localization:** Hindi/English requirements and date, currency, and number formatting must be confirmed; currency is INR for the known pilot.
- **Observability:** monitor API failures, notification failures, AI failures, background-job backlog, payment-review queues, and suspicious access.
- **Backups:** maintain tested database and file backups with documented restore procedures.
- **Change safety:** use migrations/versioned configuration for billing and permission changes.
- **Testability:** maintain automated unit, integration, authorization, tenant-isolation, and critical workflow tests.

## 14. MVP acceptance checklist

The MVP is functionally ready for pilot review when:

- A Super Admin can create and manage more than one society.
- A Society Admin cannot access another society’s rooms, residents, visitors, complaints, bills, notices, or payment claims.
- A Society Admin can invite a resident, the resident can authenticate with the registered mobile number, and the Admin can deactivate access.
- A Guard can record a visitor in the digital register with the approved MVP fields, and the workflow does not require resident approval.
- A Resident can submit a complaint and see its status; authorized staff can update it with an audit trail.
- A Society Admin can publish a notice; the Resident can view it in-app.
- A Society Admin can configure amounts different from the pilot’s ₹6,500 and generate combined rent + maintenance bills.
- A Resident can submit a UPI payment claim and an authorized reviewer can manually verify or reject it.
- The system does not mark a payment verified without the approved manual or real-integrated process.
- A Caretaker can view pending collection work without being granted unapproved payment-verification rights.
- AI complaint categorization and notice summarization are clearly labelled as suggestions and can be overridden.
- No workflow claims automated WhatsApp delivery or automatic UPI verification without the corresponding integration.
- Security, tenant-isolation, audit, backup, and operational monitoring tests pass for the pilot scope.

## 15. Dependencies and risks

- Final authentication and OTP provider selection.
- Confirmed room, resident, and billing model for the pilot society.
- Notification provider and consent requirements.
- Availability and quality of UPI reference/evidence for manual reconciliation.
- Visitor data fields, retention rules, and whether optional approval is needed for selected future visitor types.
- Complaint categories, assignment, escalation, and closure rules.
- Privacy/security review for resident, visitor, payment, and AI data.
- AI provider approval, cost, latency, data handling, and fallback behavior.
- Availability of a real IMC/society integration if official ticket submission is required.
- Operational training for Society Admins, guards, caretakers, and residents.

Until these dependencies are answered, the safest MVP is a configurable, auditable society-management platform with manual UPI verification, in-app notices, and human-reviewed AI assistance.
