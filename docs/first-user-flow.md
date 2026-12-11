# First User Flow — Complaint Management System

**Product:** SmartSociety local MVP  
**Product vision:** AI-powered Society Management System  
**Scope:** One complaint from resident submission to caretaker resolution  
**Data:** Synthetic demo accounts only

## User story

As a resident, I want to report a problem once and see its status later, so I do not need to call the caretaker repeatedly for an update.

## Verified happy path

1. The resident opens the local app and uses the synthetic resident account, such as Asha Verma in room A-101.
2. The resident enters a complaint title and description and submits the form.
3. The server validates the request, identifies the demo resident, saves the complaint, and returns it with `Pending` status.
4. The caretaker opens the caretaker dashboard and sees the complaint, room, reporter, title, description, and current status.
5. The caretaker changes the status from `Pending` to `In Progress` and then to `Resolved`.
6. The resident returns to the resident view or reloads the page and sees the same complaint with the latest status.

## Acceptance criteria

- Empty title or description is rejected by the form and does not create a complaint.
- A resident can create and read their own complaint but cannot change its status.
- A caretaker can see demo-society complaints and update their status.
- A resolved complaint stores a resolved timestamp.
- The latest status is still visible after a page reload when the API is connected to persistent MongoDB.

## Current implementation boundary

This is the first implemented vertical slice. It does not yet include real authentication, production authorization, multi-society isolation, attachments, categories, priorities, assignment, comments, notifications, billing, visitors, AI, or a production deployment.

Exact duplicate complaints are currently accepted. The duplicate policy—block, warn, or intentionally reopen—remains a product decision and is listed separately in `docs/remaining-work.md`.
