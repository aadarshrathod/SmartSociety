# SmartSociety — Database Design

**Product:** SmartSociety – AI-powered Multi-Society Management Platform  
**Database:** MongoDB with Mongoose or an equivalent ODM  
**Document status:** MVP technical design  
**Date:** 10 December 2026

## 1. Purpose and design principles

This document translates the product requirements into a practical MongoDB design for a multi-society platform. It is a design proposal, not an implementation. No application code should be written until the unresolved business rules in this document are confirmed.

The design follows these principles:

1. Every society-owned record has an authoritative society identifier.
2. Society scope is derived from the authenticated membership on the server; it is never trusted from a browser request.
3. Historical financial, complaint, visitor, and audit records are preserved when a resident leaves.
4. Money status is explicit and human-reviewable. A recorded UPI claim is not automatically a verified payment.
5. AI output is stored as a suggestion with a confidence value and reviewer history, not as an unquestionable business decision.
6. Small-society workflows should remain understandable: rooms, residents, monthly bills, payment claims, complaints, notices, and a digital visitor register.

## 2. MongoDB conventions

### 2.1 Common fields

Most collections should contain:

| Field | Type | Purpose |
|---|---|---|
| _id | ObjectId | MongoDB document identifier |
| createdAt | Date | Creation timestamp, written by the server |
| updatedAt | Date | Last modification timestamp, written by the server |

Mutable business records should also use:

| Field | Type | Purpose |
|---|---|---|
| createdBy | ObjectId | User who created the record |
| updatedBy | ObjectId | User who last changed the record |
| version | Number | Optimistic-concurrency or audit version when needed |

Dates are stored in UTC and displayed in the society’s configured timezone. Money is stored as integer minor units, such as paise, rather than floating-point values. For Indian rupees, 650000 represents ₹6,500. The API may expose formatted rupee amounts separately.

Phone numbers should be normalized to E.164 format before storage. Sensitive text, uploaded proof images, and visitor images should not be stored in arbitrary public URLs.

### 2.2 Status conventions

Statuses are strings with an allowlist. The API must reject unknown values. Status transitions must be checked server-side, and important transitions must create audit events.

## 3. Tenant and identity model

The design separates a platform identity from a society membership:

User → Membership → Society  
User → Occupancy → Room  
Membership roles determine what a user can do in a society.

This lets the platform support the possibility that one mobile number may eventually be associated with more than one society without making that an unconfirmed MVP promise.

### 3.1 users

Stores platform-level identity and authentication metadata. It must not contain society-specific permissions.

| Field | Type | Required | Notes |
|---|---|---:|---|
| mobileE164 | String | Yes | Normalized mobile number; unique at platform level only if the confirmed authentication rule requires it |
| fullName | String | Yes | Display name |
| email | String | No | Only if email is collected |
| status | String | Yes | ACTIVE, SUSPENDED, DEACTIVATED |
| lastLoginAt | Date | No | Updated after successful login |
| preferredLanguage | String | No | Do not assume languages until confirmed |
| consentVersion | String | No | Version of accepted privacy/terms notice |
| consentAt | Date | No | Time of latest consent |

The platform should not store an OTP value in this collection. OTP challenges should be short-lived and hashed, or handled by an approved authentication provider.

### 3.2 societies

Represents an independently managed customer society or rental building.

| Field | Type | Required | Notes |
|---|---|---:|---|
| name | String | Yes | Society/building name |
| address | Object | Yes | Address fields approved for the pilot |
| timezone | String | Yes | Default Asia/Kolkata unless changed |
| status | String | Yes | ONBOARDING, ACTIVE, SUSPENDED, ARCHIVED |
| settings | Object | Yes | Billing, complaint, visitor, notification, and privacy settings |
| billingCurrency | String | Yes | INR for the initial India pilot |
| defaultBillingRule | Object | No | Only if the society chooses a default |
| dataRetention | Object | No | Society-configurable retention where legally and operationally allowed |
| primaryAdminMembershipId | ObjectId | No | Reference to memberships |

The pilot’s combined monthly amount of ₹6,500 must not be stored as a platform-wide constant. It may be a society or room configuration after the society confirms what it represents.

### 3.3 memberships

Connects a user to a society and grants one or more society-scoped roles.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| userId | ObjectId | Yes | Reference to users |
| roles | Array of String | Yes | SOCIETY_ADMIN, SECURITY_GUARD, CARETAKER, RESIDENT |
| status | String | Yes | INVITED, ACTIVE, SUSPENDED, DEACTIVATED |
| assignedGateIds | Array of ObjectId | No | Optional future gate restriction |
| invitedBy | ObjectId | No | User reference |
| joinedAt | Date | No | When invitation was accepted |
| deactivatedAt | Date | No | Access end, without deleting history |
| deactivationReason | String | No | Admin-entered reason, subject to privacy rules |

The Super Admin role is platform-scoped. It may be represented by a separate platform role on the user or a platform-admin collection; it should not be granted merely by inserting a society membership.

### 3.4 invitations

Tracks resident and staff onboarding without creating an active membership before acceptance.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| mobileE164 | String | Yes | Invite destination |
| intendedRole | String | Yes | RESIDENT, CARETAKER, SECURITY_GUARD, or SOCIETY_ADMIN |
| roomId | ObjectId | No | Used for a resident invitation if known |
| tokenHash | String | Yes | Hashed, single-use invite token |
| status | String | Yes | PENDING, ACCEPTED, EXPIRED, CANCELLED |
| expiresAt | Date | Yes | Token expiry |
| acceptedByUserId | ObjectId | No | Resulting user |
| createdBy | ObjectId | Yes | Inviting admin |

## 4. Society structure and resident relationships

### 4.1 rooms

Represents a flat, unit, rented room, or other accommodation unit. The society must confirm which meaning applies.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| label | String | Yes | Room/flat identifier, unique within a society |
| block | String | No | Optional block/building |
| floor | String or Number | No | Optional |
| type | String | No | ROOM, FLAT, SHOP, OTHER; final list unresolved |
| status | String | Yes | ACTIVE, VACANT, INACTIVE |
| billingConfig | Object | Yes | Society-approved rent/maintenance rule or amounts |
| notes | String | No | Restricted to admin roles |

Suggested billingConfig fields:

| Field | Type | Notes |
|---|---|---|
| rentAmountMinor | Number | Monthly rent in paise |
| maintenanceAmountMinor | Number | Monthly maintenance in paise |
| effectiveFrom | Date | Effective billing date |
| dueDay | Number | 1–28 is a safer initial range |
| lateFeeRule | Object | Keep absent until the business rule is confirmed |

If amounts vary by resident, occupancy, or period, use a separate billing-rules collection rather than overwriting room history.

### 4.2 occupancies

Preserves the history of which users were associated with which rooms.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| roomId | ObjectId | Yes | Reference to rooms |
| userId | ObjectId | Yes | Reference to users |
| membershipId | ObjectId | Yes | Society membership |
| occupancyType | String | Yes | OWNER, TENANT, OCCUPANT, OTHER; confirm final values |
| isBillPayer | Boolean | Yes | Whether bills are addressed to this occupant |
| startAt | Date | Yes | Occupancy start |
| endAt | Date | No | Null while active |
| status | String | Yes | ACTIVE, ENDED |
| notes | String | No | Restricted |

Do not delete an ended occupancy if it is referenced by a bill, complaint, visitor, or payment claim.

## 5. Billing and payment collections

The current real-world workflow is UPI payment plus manual register/WhatsApp tracking. The database should make that workflow visible without claiming bank-level verification.

### 5.1 bills

One monthly bill for one room or billable occupancy. It may contain separate rent and maintenance line items.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| roomId | ObjectId | Yes | Room being billed |
| billToOccupancyId | ObjectId | No | Historical billing relationship |
| billToUserId | ObjectId | No | Resident/payer at issue time |
| billingPeriod | String | Yes | Canonical YYYY-MM |
| lineItems | Array | Yes | Each item has code, label, amountMinor |
| subtotalMinor | Number | Yes | Sum of line items |
| adjustmentMinor | Number | Yes | Default zero; reason required when non-zero |
| totalDueMinor | Number | Yes | Final amount due |
| dueDate | Date | Yes | Society-configured due date |
| status | String | Yes | DRAFT, ISSUED, CANCELLED |
| paymentStatus | String | Yes | UNPAID, PARTIALLY_PAID, PAID |
| issuedAt | Date | No | Publication time |
| cancelledAt | Date | No | Cancellation must be audited |
| cancellationReason | String | No | Required for cancellation |

Overdue is a derived condition: an issued bill whose outstanding amount is greater than zero and whose due date has passed. If the society wants an explicit OVERDUE status, this must be made a controlled state transition rather than a display-only mutation.

The two-to-three-day late-payment observation should be measured through dueDate and verified paymentAt. It must not automatically create a penalty or resident risk label until the society confirms a late-fee rule.

### 5.2 paymentClaims

Represents a resident-submitted claim that a UPI payment was made.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| billId | ObjectId | Yes | Referenced bill |
| payerUserId | ObjectId | Yes | Claim submitter |
| claimedAmountMinor | Number | Yes | Amount claimed |
| claimedAt | Date | Yes | Payment date supplied by resident |
| upiReference | String | No | UTR/reference; uniqueness behavior needs confirmation |
| proofFileId | ObjectId | No | Private file metadata |
| status | String | Yes | SUBMITTED, UNDER_REVIEW, VERIFIED, REJECTED, CANCELLED |
| reviewedBy | ObjectId | No | Authorized reviewer |
| reviewedAt | Date | No | Review time |
| rejectionReason | String | No | Required for rejection |
| verifiedAmountMinor | Number | No | Amount accepted by reviewer |
| aiCheckJobId | ObjectId | No | Optional AI/OCR review |

A verified claim should have one reviewer and a timestamp. The application must not mark a claim VERIFIED solely because a UPI reference is present or an image looks plausible. Automatic verification requires a real payment integration or another approved source of truth.

### 5.3 collectionActivities

Optional but recommended for the caretaker workflow if the pilot wants to replace registers and WhatsApp follow-ups.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| billId | ObjectId | Yes | Bill being followed up |
| residentUserId | ObjectId | No | Resident contacted |
| actorUserId | ObjectId | Yes | Caretaker/admin |
| activityType | String | Yes | REMINDER, CALL, MESSAGE, PROMISE_TO_PAY, NOTE |
| occurredAt | Date | Yes | Activity time |
| nextFollowUpAt | Date | No | Optional next action |
| note | String | No | Avoid unnecessary sensitive detail |

This collection is an assumption for the MVP. It can be deferred if the first pilot only needs a pending-bills dashboard.

## 6. Complaints, notices, visitors, and notifications

### 6.1 complaints

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| createdByUserId | ObjectId | Yes | Resident, caretaker, or admin |
| roomId | ObjectId | No | If related to a room |
| category | String | Yes | Human-confirmed category |
| description | String | Yes | Original resident/caretaker text |
| summary | String | No | Human-edited concise summary |
| priority | String | Yes | NORMAL initially; HIGH/URGENT rules need confirmation |
| status | String | Yes | SUBMITTED, ACKNOWLEDGED, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED, REOPENED, REJECTED |
| assignedToUserId | ObjectId | No | Caretaker/staff/admin |
| attachmentFileIds | Array of ObjectId | No | Private files |
| resolutionNote | String | No | Required before resolved/closed |
| resolvedAt | Date | No | Resolution time |
| closedAt | Date | No | Closure time |
| aiSuggestionId | ObjectId | No | Latest suggestion |

Store status history in complaintEvents or auditEvents rather than replacing the past. The final rules for reopening, SLAs, escalation, and whether residents can close complaints are unresolved.

### 6.2 complaintEvents

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| complaintId | ObjectId | Yes | Parent complaint |
| eventType | String | Yes | CREATED, ASSIGNED, COMMENTED, STATUS_CHANGED, AI_SUGGESTED, etc. |
| fromStatus | String | No | Previous state |
| toStatus | String | No | New state |
| actorUserId | ObjectId | Yes | Human or system actor |
| note | String | No | Event context |
| createdAt | Date | Yes | Immutable event time |

### 6.3 notices

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| title | String | Yes | Notice title |
| body | String | Yes | Original authoritative notice |
| summary | String | No | AI or human-written summary |
| target | Object | Yes | ALL, ROOM_IDS, USER_IDS, ROLE, or approved group |
| status | String | Yes | DRAFT, PUBLISHED, ARCHIVED |
| publishedAt | Date | No | Publication time |
| expiresAt | Date | No | Optional |
| createdByUserId | ObjectId | Yes | Author |
| aiSummaryJobId | ObjectId | No | Optional AI job |

The original body must remain available to authorized users even when a summary exists.

### 6.4 noticeReads

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| noticeId | ObjectId | Yes | Notice |
| userId | ObjectId | Yes | Reader |
| readAt | Date | Yes | Read timestamp |

Whether a notice read is an acknowledgement with legal or operational significance is unresolved. Treat it as a simple read marker in the MVP.

### 6.5 visitorEntries

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| intendedRoomId | ObjectId | Yes | Target room |
| intendedResidentUserId | ObjectId | No | Optional future association; not required for the MVP register |
| visitorName | String | Yes | Minimum required visitor detail |
| visitorMobile | String | Yes | Confirmed MVP visitor detail |
| purpose | String | No | Optional |
| vehicleNumber | String | No | Optional and unresolved |
| imageFileId | ObjectId | No | Optional and privacy-sensitive |
| status | String | Yes | RECORDED, ENTERED, CANCELLED in the MVP; EXITED is future |
| guardUserId | ObjectId | Yes | Creating guard |
| entryAt | Date | Yes | Gate arrival/entry time |
| exitAt | Date | No | Not recorded in the MVP; future field |
| notes | String | No | Guard notes |

Visitor fields must be minimized. The MVP does not require resident approval, resident decision fields, or an approval timeout. The final rules for delivery workers, pre-approvals, recurring staff, and retention are unresolved.

### 6.6 notifications

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| recipientUserId | ObjectId | Yes | Recipient |
| type | String | Yes | VISITOR_APPROVAL, BILL, COMPLAINT, NOTICE, SYSTEM |
| entityType | String | No | Referenced entity type |
| entityId | ObjectId | No | Referenced entity |
| title | String | Yes | Short title |
| body | String | Yes | Message |
| channel | String | Yes | IN_APP, PUSH, SMS, EMAIL, WHATSAPP_MANUAL |
| status | String | Yes | CREATED, SENT, READ, FAILED |
| readAt | Date | No | In-app read time |
| expiresAt | Date | No | Optional |

Manual WhatsApp sharing should be represented as a user action or link-copy action, not as a delivered WhatsApp notification. A WhatsApp API integration requires separate provider, consent, template, and delivery rules.

## 7. AI, files, sessions, and audit

### 7.1 aiJobs

Stores asynchronous AI requests and reviewable results.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| requestedByUserId | ObjectId | Yes | Initiator |
| entityType | String | Yes | COMPLAINT, NOTICE, PAYMENT_CLAIM |
| entityId | ObjectId | Yes | Source record |
| taskType | String | Yes | CLASSIFY_COMPLAINT, SUMMARIZE_NOTICE, EXTRACT_PAYMENT |
| status | String | Yes | QUEUED, RUNNING, SUCCEEDED, FAILED, REVIEWED |
| provider | String | No | AI provider name |
| model | String | No | Model identifier |
| promptVersion | String | No | Versioned prompt reference |
| output | Object | No | Validated structured suggestion, not raw executable instructions |
| confidence | Number | No | 0–1, if provider supplies a meaningful value |
| reviewedByUserId | ObjectId | No | Human reviewer |
| reviewedAt | Date | No | Review time |
| errorCode | String | No | Safe failure classification |
| expiresAt | Date | No | Retention control for sensitive data |

Do not send more personal data to an AI provider than the task needs. Provider retention, data-processing terms, and resident consent require a separate privacy review.

### 7.2 mediaFiles

Stores metadata for files held in private object storage.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | Yes | Tenant key |
| uploadedByUserId | ObjectId | Yes | Uploader |
| purpose | String | Yes | PAYMENT_PROOF, COMPLAINT_ATTACHMENT, VISITOR_IMAGE |
| objectKey | String | Yes | Non-public storage key |
| contentType | String | Yes | Allowlisted MIME type |
| sizeBytes | Number | Yes | Enforce a limit |
| checksum | String | No | Duplicate/integrity check |
| status | String | Yes | UPLOADING, AVAILABLE, QUARANTINED, DELETED |
| retentionUntil | Date | No | Deletion schedule |

Use signed, short-lived download URLs after an authorization check. Do not expose predictable object keys.

### 7.3 sessions

If the platform uses its own session/refresh-token system, store only hashed refresh tokens or session identifiers.

| Field | Type | Required | Notes |
|---|---|---:|---|
| userId | ObjectId | Yes | User |
| tokenHash | String | Yes | Never store a raw refresh token |
| deviceLabel | String | No | User-visible device label |
| expiresAt | Date | Yes | TTL index candidate |
| revokedAt | Date | No | Logout/revocation |
| lastUsedAt | Date | No | Security monitoring |

### 7.4 auditEvents

Immutable record of security-sensitive and business-significant actions.

| Field | Type | Required | Notes |
|---|---|---:|---|
| societyId | ObjectId | No | Null for platform-level actions |
| actorUserId | ObjectId | No | Null only for approved system events |
| actorRole | String | No | Role at time of action |
| action | String | Yes | e.g. BILL_ISSUED, PAYMENT_VERIFIED |
| entityType | String | Yes | Entity category |
| entityId | ObjectId | No | Entity reference |
| requestId | String | Yes | Correlates the request |
| before | Object | No | Redacted prior values |
| after | Object | No | Redacted new values |
| ipHashOrAddress | String | No | Store only according to privacy policy |
| userAgent | String | No | Optional security metadata |
| createdAt | Date | Yes | Immutable timestamp |

Audit data must not include OTPs, passwords, raw access tokens, or unnecessary payment proofs.

## 8. Relationships and deletion behavior

MongoDB references are preferred for high-cardinality or historical records. Small stable settings may be embedded.

Core relationships:

- Society has many memberships, rooms, occupancies, bills, complaints, notices, visitors, notifications, files, AI jobs, and audit events.
- User has many memberships, occupancies, complaints created, visitor decisions, payment claims, and sessions.
- Room has many historical occupancies and bills.
- Bill has many payment claims and collection activities.
- Complaint has many complaint events and attachments.
- Notice has many notice reads.
- Visitor entry references one society, one target room, one guard, and optionally one resident.

Recommended behavior:

- Deactivate users and memberships; do not cascade-delete their history.
- Archive rooms after they stop being used; do not delete referenced rooms.
- Cancel erroneous bills with an audit event; do not silently overwrite an issued amount.
- Retain payment claims and verification decisions long enough for the society’s confirmed retention policy.
- Delete or anonymize files only after checking whether an audit/legal/operational retention rule requires them.
- Use scheduled retention jobs only after the retention policy is approved.

## 9. Required indexes

Indexes must be tested against real query patterns and reviewed as data grows. All tenant-scoped indexes begin with societyId unless the collection is platform-only.

### 9.1 Identity and tenant indexes

| Collection | Index | Purpose |
|---|---|---|
| users | mobileE164 | Lookup for login; unique only if platform rule requires it |
| memberships | { societyId: 1, userId: 1 } unique | One membership per user per society |
| memberships | { societyId: 1, status: 1, roles: 1 } | Active staff/resident filters |
| memberships | { userId: 1, status: 1 } | Build a user’s active memberships |
| invitations | { societyId: 1, mobileE164: 1, status: 1 } | Pending invite lookup |
| invitations | { expiresAt: 1 } TTL only if expired invite records may be removed | Expiry cleanup; confirm retention first |

### 9.2 Society and room indexes

| Collection | Index | Purpose |
|---|---|---|
| societies | { status: 1, name: 1 } | Super Admin lists |
| rooms | { societyId: 1, label: 1 } unique | Room label unique within a society |
| rooms | { societyId: 1, status: 1 } | Active/vacant room lists |
| occupancies | { societyId: 1, roomId: 1, status: 1 } | Current room occupants |
| occupancies | { societyId: 1, userId: 1, status: 1 } | User’s current room relationship |

If the database cannot enforce “only one active occupancy of a particular type” with a partial unique index, enforce it in a transaction/service and test concurrent requests.

### 9.3 Billing and payment indexes

| Collection | Index | Purpose |
|---|---|---|
| bills | { societyId: 1, billingPeriod: 1, roomId: 1 } unique | One bill per room per period, if confirmed |
| bills | { societyId: 1, paymentStatus: 1, dueDate: 1 } | Pending/overdue collection dashboard |
| bills | { societyId: 1, billToUserId: 1, billingPeriod: -1 } | Resident bill history |
| paymentClaims | { societyId: 1, billId: 1, status: 1 } | Review queue |
| paymentClaims | { societyId: 1, payerUserId: 1, createdAt: -1 } | Resident payment history |
| paymentClaims | { societyId: 1, upiReference: 1 } sparse | Duplicate reference warning; uniqueness must be confirmed because references can be missing or shared incorrectly |
| collectionActivities | { societyId: 1, billId: 1, occurredAt: -1 } | Bill follow-up history |
| collectionActivities | { societyId: 1, nextFollowUpAt: 1, actorUserId: 1 } | Caretaker task list |

### 9.4 Operations indexes

| Collection | Index | Purpose |
|---|---|---|
| complaints | { societyId: 1, status: 1, updatedAt: -1 } | Caretaker queue |
| complaints | { societyId: 1, assignedToUserId: 1, status: 1 } | Staff work queue |
| complaints | { societyId: 1, roomId: 1, createdAt: -1 } | Resident/room history |
| complaintEvents | { societyId: 1, complaintId: 1, createdAt: 1 } | Timeline |
| notices | { societyId: 1, status: 1, publishedAt: -1 } | Notice board |
| noticeReads | { societyId: 1, noticeId: 1, userId: 1 } unique | One read marker per user |
| visitorEntries | { societyId: 1, status: 1, createdAt: -1 } | Live gate queue |
| visitorEntries | { societyId: 1, status: 1, entryAt: -1 } | Gate register/status list |
| visitorEntries | { societyId: 1, intendedRoomId: 1, createdAt: -1 } | Room visitor history |
| notifications | { societyId: 1, recipientUserId: 1, status: 1, createdAt: -1 } | In-app notification list |
| notifications | { expiresAt: 1 } TTL only if retention is approved | Notification cleanup |

### 9.5 Security and AI indexes

| Collection | Index | Purpose |
|---|---|---|
| auditEvents | { societyId: 1, createdAt: -1 } | Tenant audit log |
| auditEvents | { actorUserId: 1, createdAt: -1 } | User security review |
| auditEvents | { entityType: 1, entityId: 1, createdAt: -1 } | Entity history |
| aiJobs | { societyId: 1, status: 1, createdAt: -1 } | AI queue/review |
| aiJobs | { entityType: 1, entityId: 1, createdAt: -1 } | AI history per entity |
| mediaFiles | { societyId: 1, purpose: 1, createdAt: -1 } | Private file administration |
| sessions | { expiresAt: 1 } TTL | Expired session cleanup |

Avoid unbounded text indexes at the beginning. Search can use controlled fields and pagination; full-text search can be added after usage patterns are known.

## 10. Multi-society data isolation

Tenant isolation is an authorization requirement, not just a database convention.

### Request-time controls

1. Authenticate the user.
2. Load active memberships from the server using the user identity.
3. Resolve the selected society only from memberships or an explicitly approved Super Admin support scope.
4. Add the resolved societyId to every society-owned query.
5. Reject any request where a body, path, query, uploaded file, or socket event attempts to use a different society.
6. Check object ownership for rooms, bills, complaints, visitors, notices, and files.

### Data-access controls

- Use tenant-aware repository/service methods rather than ad hoc collection access in route handlers.
- Require societyId in every society-owned model validation.
- Never use a global find by an untrusted document ID without societyId.
- Scope unique indexes by societyId where identifiers are only locally unique.
- Prevent cross-tenant population and exports.
- Namespace object-storage keys by societyId and still perform an authorization check before issuing a download URL.
- Namespace Socket.io rooms by societyId and user ID.
- Include automated tests for guessed IDs, changed society IDs, cross-tenant exports, file URLs, background jobs, and socket subscriptions.

### Super Admin support access

Super Admin support access is a high-risk exception. It must require an explicit reason, a bounded society scope, time-limited access, masking where possible, and an audit event. The default Super Admin dashboard should show platform metadata rather than unrestricted resident details.

## 11. Role-based database permissions

The server should use an action permission matrix. The frontend can hide unavailable actions, but it cannot grant access.

| Resource/action | Super Admin | Society Admin | Caretaker | Security Guard | Resident |
|---|---|---|---|---|---|
| Manage societies | All | No | No | No | No |
| Manage memberships/staff | Support/audited | Own society | No | No | No |
| Manage rooms/occupancies | Support/audited | Own society | Read limited | No | Read own |
| Configure bills | Support/audited | Own society | No | No | No |
| View own bill | If support scope | Own society | Collection-limited | No | Own bill |
| Generate/issue bills | Support/audited | Own society | No | No | No |
| Submit payment claim | No | On behalf only if approved | If approved | No | Own bill |
| Verify/reject payment claim | Support/audited | Own society | Only if explicitly delegated | No | No |
| View collection queue | Support/audited | Own society | Own society, limited fields | No | Own bills |
| Create/update complaint | Support/audited | Own society | Own society | No | Own complaint |
| Publish notices | Support/audited | Own society | Only if delegated | No | No |
| Record visitor | Support/audited | Own society | No by default | Assigned society/gate | No |
| Approve own visitor request | No | No by default | No | No | Own request |
| View audit events | Platform scope, logged | Own society | Limited operational events | Own actions only | Own action history where useful |

The exact permission granularity, especially caretaker payment verification and guard override behavior, remains unresolved.

## 12. Billing and payment status workflows

### 12.1 Bill lifecycle

1. Admin configures an effective rent and maintenance rule.
2. A monthly bill is generated in DRAFT.
3. Admin reviews line items and total.
4. Bill becomes ISSUED and is visible to the intended resident/payer.
5. The system derives outstanding amount and overdue condition from verified allocations and dueDate.
6. Bill is PAID only when the verified payment allocation equals the payable total, unless partial/adjustment rules say otherwise.
7. A correction is performed through an adjustment or cancellation with an audit trail, not by silently editing an issued bill.

### 12.2 Payment-claim lifecycle

1. Resident views the bill and follows society-provided UPI instructions.
2. Resident submits a claim with amount, date, reference, and optional proof.
3. Claim is SUBMITTED and appears in the authorized review queue.
4. Admin or delegated reviewer moves it to UNDER_REVIEW.
5. Reviewer checks the claim against the society’s approved evidence process.
6. Reviewer marks VERIFIED with accepted amount or REJECTED with a reason.
7. Verified allocation updates the bill paymentStatus; a rejected claim does not reduce the bill balance.
8. A resident may resubmit only according to a confirmed duplicate/appeal rule.

No claim should be marked verified because of OCR output alone. If a future payment provider integration is added, its webhook and reconciliation rules must be specified separately.

### 12.3 Unresolved billing rules

- Whether a bill is per room, resident, occupancy, or owner/tenant payer.
- Whether the ₹6,500 finding is a default, a combined amount, or an example.
- Due day, grace period, late fee, waiver, discount, credit, arrears, and partial-payment behavior.
- Whether multiple claims can be applied to one bill.
- Treatment of overpayment, underpayment, duplicate UTRs, cash, bank transfer, and failed transfers.
- Who can verify claims and whether a second approval is required above a threshold.
- Whether caretakers record follow-ups or only view pending balances.
- Financial retention and export requirements.

## 13. Assumptions to validate before implementation

1. The first pilot is approximately 20–150 rooms/units.
2. A society or landlord is the paying customer; residents use the core app without a separate subscription.
3. The MVP uses manual UPI claims, not automatic payment verification.
4. In-app notices are available; mandatory visitor approval is not part of the MVP.
5. AI can suggest complaint categories and notice summaries, but a human confirms the result.
6. The initial data model should support Hindi/English content without assuming a fixed language set.
7. Data retention, privacy notices, and AI-provider terms will be approved before production use.

## 14. Recommended first database slice

For the first implementation, prioritize:

1. users, societies, memberships, invitations;
2. rooms and occupancies;
3. bills and paymentClaims;
4. complaints and complaintEvents;
5. notices, noticeReads, and notifications;
6. visitorEntries;
7. auditEvents and mediaFiles;
8. aiJobs only after the non-AI workflows persist correctly.

The first release should not create collections for accounting ledgers, amenities, marketplace, payroll, biometrics, or automated WhatsApp delivery until those features are approved.
