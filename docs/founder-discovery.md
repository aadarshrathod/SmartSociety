# SmartSociety — Founder Discovery Notes

**Status:** Ongoing discovery  
**Date started:** 10 December 2026  
**Purpose:** Record founder-verified observations, product intent, decisions, and unanswered workflow questions without replacing the existing research or requirements documents.

## 1. Product context

SmartSociety is intended to be an AI-powered Society Management System for residential apartments and societies.

The founder lives in an apartment and is using direct observations from that environment to explain the current workflows before the product scope is finalized.

## 2. Founder-verified current observations

The following statements are observations provided by the founder and are not treated as assumptions about every society:

- Visitor management is currently manual.
- When a visitor arrives, the security guard asks whom the visitor has come to meet.
- The guard records the visitor's own name in a register.
- The guard records the visitor's mobile number.
- The guard also records the visitor's arrival/visiting time.
- The guard records the target flat/room number where the visitor is going.
- After making the register entry, the guard allows the visitor to go inside.
- The guard does not record the visitor's exit time when the visitor leaves.
- Resident approval or a phone confirmation is not part of the workflow confirmed so far.
- Residents must call the caretaker to report complaints.
- The caretaker does not write the complaint in a register or WhatsApp; the complaint is managed from memory.
- For a complaint about a visible issue near a room, the caretaker gets it fixed and the resident notices the resolution themselves.
- There is no formal complaint status update or follow-up notification in this confirmed example.
- For non-visible complaints, such as plumbing or electricity issues, the resident must ask the caretaker whether the work has been completed.
- Complaints are not divided into categories; the caretaker manages them through one general workflow.
- To resolve a complaint, the caretaker calls and brings in the relevant worker, such as a plumber or electrician.
- The caretaker uses a fixed contact list of known workers/vendors.
- Repair worker charges and expenses are recorded in a register.
- The repair expense record includes the date, vendor name, issue/room, and amount.
- The Society Admin makes the payment to the repair worker/vendor.
- The caretaker communicates repair expense details to the Society Admin by phone call.
- The Society Admin pays vendors using either cash or UPI.
- After vendor payment, a cash receipt or UPI proof is also recorded/attached.
- Rent and maintenance records are maintained manually.
- The caretaker's primary rent and maintenance record is a register.
- Some payment-related information is also handled through WhatsApp.
- After paying rent, a resident sends the payment screenshot to the caretaker through WhatsApp.
- In some societies, the caretaker carries the register, checks which rooms have paid, and updates the register's payment status.
- For late or pending payments, the caretaker reminds residents by phone call and WhatsApp message.
- Reminder attempts are not recorded separately; the caretaker updates the register only when payment status changes.
- In the founder's apartment, the Society Admin does not handle daily operations directly.
- The Society Admin has delegated day-to-day management to the caretaker, who manages the operational work.
- The Society Admin becomes involved mainly for large repair expenses.
- For a large repair expense, the caretaker contacts the Society Admin by phone call.
- The caretaker obtains the Admin's approval over that phone call before proceeding.
- When multiple complaints arrive, the caretaker chooses the priority using personal judgement; there is no formal prioritization rule.
- Monthly rent and maintenance amounts vary by room; they are not the same for every room.
- Each room's rent and maintenance amount is fixed for that room, unless a later change is made.
- Residents pay the room's rent and maintenance together as one combined payment.
- The caretaker informs residents when a room's fixed rent or maintenance amount changes.
- The caretaker communicates a billing-amount change to the resident by phone call.
- The combined rent and maintenance payment is due at the beginning of the month, by the 4th of the month.
- There is no late-payment penalty.
- For late payments, the caretaker must make repeated calls to ask residents to pay.
- The caretaker marks a payment as paid after viewing the WhatsApp screenshot only.
- The caretaker does not separately verify the payment in a UPI app or bank account in this workflow.
- The payment register uses only two statuses: PAID and PENDING.
- The payment register has separate columns for rent and maintenance.
- Rent and maintenance can have different statuses for the same room; one may be PAID while the other remains PENDING.
- Residents generally already know that combined rent and maintenance is due by the 4th.
- The caretaker sends individual calls or WhatsApp messages specifically to residents who have not paid.
- Non-payment-related general society announcements are sent in a WhatsApp group.
- The caretaker sends these general WhatsApp group announcements.
- There is currently no society management app or portal; residents and staff use phone calls, WhatsApp, and the visitor register.
- Notices are shared through WhatsApp.
- Payments are managed by the caretaker.

## 3. Product intent

- First understand how residents, caretakers, security guards, and society admins work each day.
- Document how each workflow is handled today and where the real friction occurs.
- Decide what SmartSociety should build only after the business workflow is understood.
- Validate product adoption after demonstrating a working MVP.
- Use the MERN stack with AI where AI provides meaningful operational value.
- Do not begin application coding during discovery.

## 4. Existing decisions carried forward from approved documents

These are already documented in the existing product requirements, market research, database design, architecture, and roadmap documents:

- SmartSociety is multi-society and must enforce strict society-level data isolation.
- The planned roles are Super Admin, Society Admin, Security Guard, Caretaker, and Resident.
- Resident access is tied to a registered mobile number and society membership.
- The MVP includes rooms/residents, visitors, complaints, notices, combined rent + maintenance billing, manual UPI payment claims, and caretaker collection visibility.
- UPI claims must remain human-reviewed unless a real payment-provider integration is implemented.
- WhatsApp sharing must not be described as an integration unless an actual WhatsApp API is implemented.
- AI suggestions must be reviewable and overridable by an authorized human.
- Existing research and requirements must be preserved; new founder findings should be added as clearly labeled discovery evidence.

## 5. Current discovery state

The daily workflow for each role is not yet sufficiently detailed to finalize feature priority. The next discovery questions will be asked one at a time.

### To understand

- Resident: daily use, visitor information, payments, notices, complaint reporting, and follow-up.
- Caretaker: payment register, WhatsApp tracking, complaint handling, reminders, and handover.
- Security Guard: whether the intended resident's name is also recorded, visitor register fields, resident lookup, and exceptions.
- Society Admin: billing setup, resident/staff management, notices, oversight, and escalation.

## 6. Unresolved business rules

These must not be treated as facts until the founder confirms them:

- Whether the society is owner-managed, landlord-managed, RWA-managed, or another arrangement.
- What “room” means in the pilot: flat, unit, rental room, bed, or another accommodation unit.
- Whether a room can have multiple residents or a separate owner and tenant.
- Who decides rent and maintenance amounts and who is responsible for payment.
- Whether the caretaker only records payments or also verifies UPI evidence.
- Whether selected visitor types should receive optional resident approval after the MVP.
- Which complaint categories, priorities, statuses, and closure rules are used.
- Which notification channels are required besides WhatsApp.
- Which languages, devices, and offline conditions apply.
- What data may be stored, for how long, and who may access it.

## 7. Discovery discipline

- Confirmed founder observations will be labeled as observations.
- Existing market research claims will remain source-backed and separate from pilot facts.
- Product assumptions will be labeled as assumptions.
- Decisions will be recorded only after confirmation.
- No implementation choice should silently decide an unresolved business rule.

## 8. Confirmed current-state synthesis

The founder's apartment currently runs society operations through:

- a visitor register;
- a payment register;
- a repair-expense register;
- caretaker phone calls;
- individual WhatsApp messages;
- a WhatsApp group for general announcements.

There is no society management app or portal.

### Operational hub

The caretaker is the operational hub:

- receives resident complaints by phone;
- remembers complaints instead of recording them;
- decides complaint priority using personal judgement;
- calls fixed plumber/electrician/worker contacts;
- tells residents about non-visible complaint progress only when they ask;
- maintains room-wise payment status;
- receives payment screenshots on WhatsApp;
- calls or messages non-payers repeatedly;
- sends general WhatsApp announcements;
- coordinates repairs and keeps detailed repair-expense records;
- calls the Society Admin for large repair approval and expense details.

### Society Admin boundary

The Society Admin is not involved in normal daily operations. The Admin mainly:

- approves large repair expenses by phone;
- pays vendors using cash or UPI;
- records or retains the resulting payment proof.

### Current pain points supported by founder observations

1. Complaint information can be forgotten because it is kept in memory.
2. Non-visible complaints have no resident-visible status; residents must call to ask for progress.
3. Complaint priority is not transparent or rule-based.
4. Rent and maintenance collection requires a register, WhatsApp screenshots, repeated calls, and manual status updates.
5. Payment proof is screenshot-based and is not separately checked against a bank or UPI account.
6. Payment reminders are not recorded, so the caretaker cannot see a follow-up history.
7. Visitor records capture entry details but not exit time.
8. The caretaker carries most operational knowledge, creating a continuity risk if the caretaker is unavailable.
9. General announcements and payment reminders use different WhatsApp patterns and are not centrally searchable.
10. Repair expenses are detailed in a register, but the Admin approval/payment handoff is phone-based.

## 9. Provisional product direction

This section is a product recommendation based on the confirmed observations. It is not yet a final business decision.

SmartSociety should first be a **caretaker-first operations system**, not a broad resident social app and not an Admin-only dashboard.

### Recommended first value proposition

> Replace the caretaker's memory, registers, repeated calls, and scattered WhatsApp messages with one room-wise, auditable daily workspace.

### Recommended MVP priority

1. **Caretaker dashboard and task queue**
   - pending rent and maintenance by room;
   - payment proof review;
   - complaints with owner, status, priority, and next action;
   - repair/vendor follow-up;
   - notices and reminders.

2. **Room-wise billing and payment tracking**
   - separate rent and maintenance columns;
   - fixed amount per room, configurable by Society Admin;
   - combined payment due by the 4th;
   - separate PAID/PENDING status for rent and maintenance;
   - resident payment-proof upload;
   - human review only;
   - no late penalty unless a future rule is approved.

3. **Complaint tracking**
   - resident submits a complaint instead of only calling;
   - caretaker records category, description, assigned worker, status, and next action;
   - resident can see progress for non-visible work;
   - visible complaints can still be closed simply after the caretaker completes them;
   - status history prevents the complaint from being forgotten.

4. **Digital visitor register**
   - visitor name, mobile number, arrival time, and target flat/room number;
   - guard-first, fast entry screen;
   - no exit-time field unless the society chooses to add it;
   - resident approval should not be assumed as a current requirement.

5. **Structured communication**
   - general announcements in one in-app feed;
   - targeted payment reminders;
   - manual WhatsApp copy/share if needed;
   - no automatic WhatsApp integration claim without an approved API.

6. **Repair and vendor record**
   - fixed vendor contacts;
   - issue/room, date, vendor, amount, approval, payment method, and proof;
   - Admin approval for large repair expenses;
   - caretaker can prepare the record while Admin performs the payment.

### AI should follow, not lead

AI should be added after the basic workflows are reliable:

- suggest complaint categories from resident text or voice;
- summarize a complaint for the caretaker;
- suggest complaint priority with an explanation, while the caretaker remains the decision-maker;
- extract payment screenshot fields as review assistance, never as automatic verification;
- draft a general notice from caretaker-provided text.

The first AI feature should not be a generic chatbot. The strongest initial AI use is reducing caretaker effort while preserving human control.

## 10. Product decisions still requiring confirmation

The most important remaining decision is visitor approval:

- **Current fact:** the guard records visitor details and allows entry; resident approval is not part of the confirmed current workflow.
- **Confirmed MVP decision:** SmartSociety will preserve this simple register flow. Mandatory resident approval is not part of the MVP.
- **Future option:** resident approval may be introduced later as an optional society-configured control for selected visitor types or time periods.

### Confirmed MVP decision

The first MVP will use a **digital visitor register without mandatory resident approval**:

1. Guard records visitor name, mobile number, arrival time, and target flat/room number.
2. The system creates a searchable visitor entry immediately.
3. Resident approval/notification can be added as an optional feature or society setting after the basic flow is adopted.
4. The gate workflow should not stop only because a resident is unavailable by phone or app.

Reasoning: this directly replaces the current paper register with very little behavior change. Mandatory approval would add resident availability, notification, and guard-training dependencies before SmartSociety has proved basic adoption. Approval remains a valuable future safety control for selected visitor types or time periods.

This is now a founder-confirmed MVP decision. The future approval option remains a separate product decision.

Other unresolved rules remain listed in Section 6 and in the existing product requirements document.
