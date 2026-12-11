# SmartSociety — System Architecture

**Product:** SmartSociety – AI-powered Multi-Society Management Platform  
**Architecture:** MERN with REST APIs and Socket.io  
**Document status:** MVP technical design  
**Date:** 10 December 2026

## 1. Architecture goals

The first system should be easy for a beginner team to understand and safe enough to support a real pilot. It should be modular without becoming a distributed-systems project.

The architecture should:

- keep the React frontend separate from the Express API;
- keep all business rules on the server;
- isolate society data on every request, job, file, and socket;
- make room-wise billing, manual UPI review, complaints, notices, and the digital visitor register explicit;
- allow AI to fail without blocking the core product;
- support one deployment at first and separate services later if actual scale requires it;
- avoid claiming automatic UPI or WhatsApp integration without real integrations.

## 2. Recommended high-level architecture

User browser/mobile web app  
→ React client  
→ HTTPS REST API and authenticated Socket.io connection  
→ Express application  
→ authentication, tenant, role, validation, and domain services  
→ MongoDB

The backend also connects to:

- an approved OTP/SMS or authentication provider;
- private object storage for payment proofs and complaint attachments;
- an optional Redis-backed job queue for AI and notification work;
- an AI provider through a server-side adapter;
- a future payment gateway only after a real integration is approved.

### MVP deployment shape

For the first pilot, a modular monolith is recommended:

- one React frontend;
- one Node.js/Express API process;
- one Socket.io endpoint served by the backend;
- one MongoDB database or cluster;
- one private object-storage bucket;
- one optional Redis instance for background jobs.

The code should have module boundaries even if it runs as one service. This gives a beginner team a simple deployment while preserving a path to workers or services later.

## 3. MERN technology choices

| Layer | Recommended choice | Reason |
|---|---|---|
| Frontend | React with Vite | Simple local development and build process |
| Frontend routing | React Router | Role-aware pages and protected routes |
| Server state | TanStack Query or a small equivalent | Caching, loading states, and mutation handling |
| UI styling | One consistent component system | Faster pilot delivery and accessible forms |
| Backend | Node.js with Express | Familiar MERN API layer |
| Database | MongoDB with Mongoose | Flexible society settings and document-oriented records |
| Validation | Zod, Joi, or express-validator | Validate every request at the API boundary |
| Real-time | Socket.io, optional | Future visitor approval or live operational updates; not required for the MVP register |
| Jobs | BullMQ with Redis, or a simple durable worker | AI, notifications, and retries without blocking requests |
| File storage | S3-compatible private object storage | Safer than serving uploads from the application server |
| Testing | Vitest/Jest, Supertest, and Playwright | Unit, API, and browser acceptance coverage |
| Observability | Structured logs, error tracking, health checks | Diagnose pilot failures quickly |

These are recommendations, not locked vendor choices. Authentication, hosting, SMS, push notifications, storage, and AI providers remain open until cost, privacy, and availability are reviewed.

## 4. Frontend folder structure

The frontend should be organized by business feature rather than one large components folder.

    client/
      src/
        app/
          App
          routes
          queryClient
          authStore
        components/
          Button
          FormField
          StatusBadge
          DataTable
          EmptyState
          ErrorState
        layouts/
          AuthLayout
          SocietyLayout
          AdminLayout
          GuardLayout
        features/
          auth/
            pages
            api
            components
            schemas
          society/
            pages
            api
            components
          roomsResidents/
            pages
            api
            components
          billing/
            pages
            api
            components
          payments/
            pages
            api
            components
          complaints/
            pages
            api
            components
          notices/
            pages
            api
            components
          visitors/
            pages
            api
            components
          notifications/
            api
            components
        lib/
          httpClient
          socketClient
          dateTime
          permissions
          fileUpload
        types/
        styles/
        main
      public/

Frontend rules:

- route guards improve user experience but are not security;
- permission checks should hide unavailable actions, while the API remains authoritative;
- forms should display server validation errors clearly;
- all list screens should support loading, empty, error, pagination, and retry states;
- status badges should use the same labels and colors across billing, complaints, payments, and visitors;
- guard and caretaker screens should minimize typing and unnecessary navigation;
- resident screens should show the original notice/bill information, not only AI summaries.

## 5. Backend folder structure

The server should use domain modules with a consistent controller → service → repository flow.

    server/
      src/
        config/
          env
          database
          storage
        app/
          expressApp
          errorHandler
          routes
        middleware/
          authenticate
          resolveSociety
          authorize
          validate
          rateLimit
          requestId
          uploadSecurity
        modules/
          auth/
            auth.routes
            auth.controller
            auth.service
            auth.repository
            auth.validation
          societies/
          memberships/
          rooms/
          occupancies/
          billing/
          payments/
          collectionActivities/
          complaints/
          notices/
          visitors/
          notifications/
          files/
          audit/
          ai/
        sockets/
          socketServer
          socketAuth
          visitorHandlers
        jobs/
          queue
          aiWorker
          notificationWorker
          retentionWorker
        db/
          models
          indexes
          seed
        shared/
          errors
          enums
          pagination
          money
          logger
        server
      tests/
        unit
        integration
        security

Each domain module owns its request validation, service rules, model access, and tests. Controllers should be thin. A controller must not contain a second, inconsistent version of billing or tenant rules.

## 6. Request and response conventions

### Base URL

Use a versioned API base path:

    /api/v1

### Successful response shape

Use a consistent envelope such as:

    {
      data: ...,
      meta: { requestId, page, pageSize, total }
    }

The exact JSON casing and envelope are implementation decisions, but they must be consistent.

### Error response shape

Errors should contain:

- a stable machine-readable code;
- a safe user-facing message;
- a request ID;
- field errors when validation fails.

Do not return stack traces, database details, tokens, provider secrets, or raw AI prompts to clients.

### List behavior

All list endpoints should support:

- page/pageSize or cursor pagination;
- stable sort;
- allowed filter fields only;
- tenant scope from the authenticated context;
- a maximum page size;
- explicit totals only where the query cost is acceptable.

## 7. REST API surface

This is the initial API contract proposal. It is not application code. Exact request fields must follow the database design and confirmed business rules.

### 7.1 Authentication

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| POST | /auth/request-otp | Public | Start mobile verification |
| POST | /auth/verify-otp | Public | Verify challenge and create session |
| POST | /auth/refresh | Authenticated session | Rotate/refresh session |
| POST | /auth/logout | Authenticated | Revoke current session |
| GET | /auth/me | Authenticated | Return user and active memberships |

The project requirements do not yet choose OTP, password, or both. OTP endpoints are a provisional design because residents log in with registered mobile numbers.

### 7.2 Platform and society administration

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | /societies | Super Admin | List platform societies |
| POST | /societies | Super Admin | Create a society |
| GET | /societies/:societyId | Super Admin, assigned society roles | Read permitted society profile |
| PATCH | /societies/:societyId | Super Admin, Society Admin | Update permitted settings |
| POST | /societies/:societyId/suspend | Super Admin | Suspend society |
| GET | /societies/:societyId/memberships | Super Admin, Society Admin | List authorized members |
| POST | /societies/:societyId/invitations | Society Admin | Invite resident or staff |
| PATCH | /societies/:societyId/memberships/:membershipId | Super Admin, Society Admin | Change status or role within policy |

The server must derive the effective society scope from the authenticated user. A URL parameter is only a candidate target, not proof of access.

### 7.3 Rooms, residents, and staff

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | /societies/:societyId/rooms | Society Admin, Caretaker limited | List rooms |
| POST | /societies/:societyId/rooms | Society Admin | Create room |
| PATCH | /societies/:societyId/rooms/:roomId | Society Admin | Update or deactivate room |
| GET | /societies/:societyId/occupancies | Society Admin, Caretaker limited | List current/history relationships |
| POST | /societies/:societyId/occupancies | Society Admin | Assign resident to room |
| PATCH | /societies/:societyId/occupancies/:occupancyId/end | Society Admin | End occupancy |
| GET | /societies/:societyId/residents | Society Admin, Caretaker limited | List residents with field masking |
| GET | /societies/:societyId/residents/me | Resident | Read own society profile |
| PATCH | /societies/:societyId/residents/me | Resident | Update permitted profile fields |

### 7.4 Billing and payments

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | /societies/:societyId/bills | Admin, Caretaker limited, Resident own | List bills |
| POST | /societies/:societyId/bills/generate | Society Admin | Generate monthly drafts |
| POST | /societies/:societyId/bills/:billId/issue | Society Admin | Issue a reviewed bill |
| PATCH | /societies/:societyId/bills/:billId | Society Admin | Correct only through approved rule |
| GET | /societies/:societyId/bills/:billId | Authorized scope | Read bill |
| POST | /societies/:societyId/bills/:billId/payment-claims | Resident, authorized staff | Submit manual UPI claim |
| GET | /societies/:societyId/payment-claims | Admin, authorized caretaker | Review queue |
| POST | /societies/:societyId/payment-claims/:claimId/review | Admin, explicitly delegated role | Verify or reject claim |
| GET | /societies/:societyId/collections/summary | Admin, Caretaker | Pending/verified collection view |
| POST | /societies/:societyId/collection-activities | Caretaker, Admin | Record follow-up if enabled |

The payment-claims review endpoint must never be named or presented as automatic UPI verification. It records a human decision unless a separately approved provider integration exists.

### 7.5 Complaints

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | /societies/:societyId/complaints | Admin, Caretaker, Resident own | List complaints |
| POST | /societies/:societyId/complaints | Resident, Caretaker, Admin | Create complaint |
| GET | /societies/:societyId/complaints/:complaintId | Authorized scope | Read complaint |
| PATCH | /societies/:societyId/complaints/:complaintId | Admin, assigned caretaker | Update status/details |
| POST | /societies/:societyId/complaints/:complaintId/comments | Authorized scope | Add permitted comment |
| POST | /societies/:societyId/complaints/:complaintId/reopen | Resident or authorized role | Request reopening if enabled |
| GET | /societies/:societyId/complaints/:complaintId/events | Authorized scope | Read audit timeline |

### 7.6 Notices and notifications

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | /societies/:societyId/notices | Members | List targeted notices |
| POST | /societies/:societyId/notices | Admin, delegated caretaker | Create draft |
| PATCH | /societies/:societyId/notices/:noticeId | Author/admin | Edit draft |
| POST | /societies/:societyId/notices/:noticeId/publish | Admin | Publish |
| POST | /societies/:societyId/notices/:noticeId/archive | Admin | Archive |
| POST | /societies/:societyId/notices/:noticeId/read | Resident/member | Mark in-app read |
| GET | /societies/:societyId/notifications | Authenticated member | Read own notifications |
| POST | /societies/:societyId/notifications/:notificationId/read | Recipient | Mark notification read |

WhatsApp can be a manual copy/share action in the UI. Do not expose an endpoint that suggests WhatsApp delivery until a real Business/API integration is configured and tested.

### 7.7 Digital visitor register

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| GET | /societies/:societyId/visitors | Guard, Admin, permitted resident history | List scoped visitor entries |
| POST | /societies/:societyId/visitors | Security Guard | Record visitor details in the digital register |
| GET | /societies/:societyId/visitors/:visitorId | Guard, Admin, permitted resident history | Read entry |
| POST | /societies/:societyId/visitors/:visitorId/enter | Security Guard | Mark entry as entered if a separate state is used |
| POST | /societies/:societyId/visitors/:visitorId/cancel | Guard, Admin | Cancel an incorrect entry |

The MVP does not require resident approval. The server must still validate the guard's society role, required visitor fields, target room, and allowed status transition. Future approval endpoints must remain disabled until a separate product decision is made.

### 7.8 Files and audit

| Method | Endpoint | Roles | Purpose |
|---|---|---|---|
| POST | /files/upload-intent | Authenticated | Request an authorized private upload |
| POST | /files/:fileId/complete | Uploader | Confirm upload metadata |
| GET | /files/:fileId/download | Authorized scope | Get short-lived signed URL |
| GET | /societies/:societyId/audit-events | Admin, limited support | Read permitted audit history |

The backend should scan or quarantine uploads, enforce file size/type limits, and verify the file’s society before returning any download URL.

## 8. Authentication and authorization

### 8.1 Authentication flow

Provisional mobile OTP flow:

1. User enters a mobile number.
2. API normalizes the number and checks whether a platform user or valid invitation exists.
3. API creates a short-lived OTP challenge, stores only a protected representation, and rate-limits attempts.
4. Approved provider delivers the OTP.
5. User submits the OTP.
6. API creates a short-lived access token/session and rotates refresh/session credentials.
7. API returns the user’s active memberships and permitted society choices.
8. Client selects a society context only from memberships returned by the server.

The exact OTP provider, password fallback, resend policy, and whether an uninvited resident can request an account are unresolved.

### 8.2 Token/session rules

- Use short-lived access tokens or server sessions.
- Rotate refresh tokens and revoke them on logout or suspicious reuse.
- Store refresh tokens only in secure, HttpOnly cookies if cookie sessions are chosen.
- Never store long-lived secrets in localStorage if a safer session design is available.
- Include user identity, session ID, and permitted context; do not treat a client-supplied role as authoritative.
- Re-check membership status for sensitive operations.
- Require re-authentication or step-up verification for high-risk actions if the pilot demands it, especially payment verification and role changes.

### 8.3 Authorization middleware

Every protected REST request follows:

1. Parse and authenticate credentials.
2. Load user and active memberships.
3. Resolve a society context.
4. Check role/action permission.
5. Query the target object with societyId and object-level conditions.
6. Execute an allowed state transition.
7. Write an audit event for significant actions.

The same rules apply to background jobs and Socket.io events. Frontend routes are not an authorization boundary.

## 9. Socket.io architecture for future optional live updates

Socket.io is optional for the MVP. REST persists the visitor record and remains the system of record. Socket.io may later provide low-latency updates for an optional resident approval flow or live staff queues.

### 9.1 Connection flow

1. Client obtains an authenticated session.
2. Client opens a Socket.io connection using the approved token/session mechanism.
3. Server authenticates the handshake.
4. Server loads active memberships and permitted roles.
5. Server joins only authorized rooms:
   - society-level operational room for approved staff;
   - user-specific room for resident notifications;
   - guard/gate room if gates are later introduced.
6. Server rejects arbitrary room-join requests.

Suggested room names are namespaced and generated by the server, such as:

    society:<societyId>:user:<userId>
    society:<societyId>:operations

### 9.2 Future optional approval flow

1. A future product decision enables approval for a society or visitor type.
2. Guard calls POST visitors and the API creates a visitor record.
3. The server may emit an optional notification to the authorized resident room.
4. If the resident responds, the server validates the actor and performs an explicit approval state transition.
5. The guard and operations view may receive a live update.
6. If the socket or resident is unavailable, the basic register flow remains usable; the MVP must not block entry.

### 9.3 Real-time safety

- Never trust a socket room name supplied by the client.
- Verify society membership at handshake and before sensitive events.
- Rate-limit visitor creation and any future approval actions.
- Use idempotency keys so double clicks do not create duplicate entries or future decisions.
- Use REST/database state as the source of truth after reconnect.
- Do not broadcast visitor phone numbers, images, or unrelated resident information.

## 10. AI integration architecture

AI is an assistive backend capability. It must not be required for a user to submit a complaint, publish a notice, or review a payment claim.

### 10.1 AI flow

1. User submits a normal complaint, notice, or payment proof.
2. API validates and persists the source record first.
3. API creates an aiJob with society scope, entity reference, task type, and prompt version.
4. API returns success without waiting for a slow model call.
5. A worker reads the job and sends a minimized, permitted payload to an AI provider through an adapter.
6. The adapter validates the response against a strict schema.
7. The worker stores the suggestion, confidence, provider/model metadata, and failure state.
8. The UI shows the suggestion as pending review.
9. An authorized human accepts, edits, or rejects it.
10. The final business field is updated only through a normal authorized service method and an audit event.

### 10.2 MVP AI tasks

#### Complaint classification

Input: complaint description, permitted room/common-area context, and optional voice transcription.  
Output suggestion: category, short summary, urgency suggestion, missing information, confidence.

#### Notice summarization

Input: original notice body and approved target context.  
Output suggestion: short summary, dates, location, actions, and uncertainty flags.

#### Payment-claim assistance

Input: permitted proof image or submitted reference fields.  
Output suggestion: OCR candidates and consistency warnings.  
Restriction: never mark a payment verified automatically.

### 10.3 AI provider boundaries

- API keys remain on the server.
- Use a provider adapter so the product is not coupled to one vendor.
- Avoid sending mobile numbers, full visitor logs, unrelated room data, or unnecessary attachments.
- Redact or tokenize sensitive fields before provider calls where possible.
- Log prompt version and model metadata without logging secrets.
- Set timeout, retry, and cost limits.
- Provide a manual fallback when the provider is unavailable.
- Retain AI input/output only for an approved period.
- Obtain privacy and data-processing approval before production use.

### 10.4 Deferred AI

Defer face recognition, biometric decisions, automatic UPI verification, resident risk scores, automatic complaint closure, and AI decisions that restrict access or essential services.

## 11. Security requirements

### 11.1 Application security

- Enforce HTTPS in every non-local environment.
- Validate and sanitize all request input.
- Use secure headers, CORS allowlists, CSRF protection where cookie authentication is used, and safe content security policy settings.
- Rate-limit OTP requests, login attempts, visitor creation, payment claims, file uploads, and AI requests.
- Use parameterized/Mongoose queries and prevent operator injection.
- Do not expose Mongoose documents directly without shaping permitted fields.
- Mask mobile numbers and payment references for roles that do not need the full value.
- Use secure, non-public file storage and short-lived signed URLs.
- Limit file MIME types and sizes; quarantine and scan uploads where supported.

### 11.2 Tenant and role security

- Add societyId to every society-owned query.
- Test guessed IDs, changed society IDs, cross-tenant exports, background jobs, and socket subscriptions.
- Do not rely on frontend hiding.
- Record role changes, membership changes, payment decisions, visitor actions, bill issue/cancel actions, complaint status changes, and support access.
- Prevent unauthorized users from downloading another society’s attachment even if they know its file ID.

### 11.3 Data and operational security

- Encrypt data in transit and use managed encryption at rest.
- Store secrets in environment-specific secret management, not in the repository.
- Separate development, staging, and production databases and storage.
- Back up MongoDB and test restoration before the pilot.
- Use least-privilege database and storage credentials.
- Keep production logs free of OTPs, tokens, full payment proofs, and unnecessary personal data.
- Define retention/deletion processes before collecting visitor images or AI inputs.
- Prepare an incident response contact and an access-revocation process.
- Conduct a privacy/legal review for resident, visitor, payment, and AI data before production.

### 11.4 Money and integration boundaries

- Do not store UPI PINs, bank passwords, or card credentials.
- Manual UPI proof is evidence for human review, not a payment gateway record.
- Do not label a claim “automatically verified” without a real integration and reconciliation source.
- Do not label a notice “sent on WhatsApp” unless a real WhatsApp API reports delivery.
- Do not block visitor access or essential services solely because a bill is pending unless a legal/business rule is separately approved.

## 12. Reliability, observability, and deployment

### Health and reliability

- Provide liveness and readiness checks.
- Use request IDs across REST, sockets, jobs, and logs.
- Use idempotency for bill generation, payment review, visitor decisions, and notification creation.
- Use transactions for multi-document financial or membership changes where supported and necessary.
- Use retries with limits for provider calls.
- Do not retry a human state transition blindly.

### Operational dashboards

Track:

- API errors and latency by endpoint;
- failed authentication/OTP requests;
- cross-tenant authorization denials;
- pending payment-claim age;
- complaint queue age;
- visitor-entry completion, data completeness, and optional socket reconnects;
- notification failures;
- AI job success, failure, latency, cost, and human correction rate;
- database health, slow queries, storage, and backup status.

### Environment plan

1. Local: developer database or isolated database, fake OTP provider, fake AI adapter, local file adapter.
2. Staging: production-like configuration with test society data and test provider credentials.
3. Pilot production: managed MongoDB, private storage, real approved authentication provider, monitored logs, backups, and an approved AI provider or AI-disabled fallback.

## 13. Architecture assumptions and unresolved decisions

### Assumptions

1. The MVP can run as a modular monolith.
2. Residents use a responsive web app or PWA before native mobile apps are justified.
3. Socket.io is optional for future visitor/operational updates; REST remains authoritative.
4. Manual UPI review is the initial payment workflow.
5. The first pilot does not require RFID, biometrics, face recognition, or guard hardware.
6. AI is asynchronous and optional.

### Unresolved

- OTP provider and final authentication method.
- Native app versus PWA and push-notification provider.
- Hosting region, backup policy, and operational owner.
- Exact room/occupancy and owner/tenant rules.
- Bill due date, grace period, late-fee, arrears, and partial-payment rules.
- Whether caretakers can verify payments or only see pending claims.
- Visitor fields, timeout, guard override, and retention.
- Required languages and voice transcription support.
- AI provider, data-processing terms, retention, and budget.
- Production privacy review and applicable data-protection obligations.
- Whether platform billing for societies is included in the first Super Admin release.

## 14. Definition of a safe architecture baseline

The architecture is ready for implementation planning when:

- the database design’s statuses and relationships are accepted;
- tenant isolation tests are specified;
- one authentication path and provider are selected;
- payment and visitor state transitions are approved;
- file and retention rules are approved;
- AI is explicitly optional and human-reviewed;
- the pilot owner accepts the supported browser/device assumptions;
- unresolved rules are recorded as product decisions rather than hidden in code.
