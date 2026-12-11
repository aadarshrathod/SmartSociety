# SmartSociety Project Hypothesis

**Startup:** SmartSociety  
**Product vision:** AI-powered Society Management System  
**First working flow:** Complaint Management  
**Hypothesis version:** 1.0  
**Date:** 11 December 2026 (IST)

## One-sentence hypothesis

If residential societies get one simple system for recording complaints and tracking responsibility and status, then residents will make fewer repeat follow-up calls and caretakers will have clearer work visibility; this complaint workflow can become the first wedge for a broader society-management product.

## Problem hypothesis

Residents currently report problems by phone or informal messages. The caretaker may remember the request, but the resident has no dependable read-back of what was reported, who is handling it, or whether it is resolved. This creates repeated follow-ups, missed context, and weak accountability.

## Customer and user hypothesis

### Primary users

- **Resident:** wants a fast report and a visible status without repeated calls.
- **Caretaker:** wants one queue of society complaints and a simple way to update progress.

### Economic or operational buyer to validate

- Society committee, property manager, or society administrator who may pay for lower administrative effort, better continuity, and resident trust.

## Solution hypothesis

SmartSociety should become a society operations layer with role-aware workflows for complaints, billing, notices, visitors, and other recurring society tasks. The first working slice intentionally proves only this path:

1. Resident submits a structured complaint.
2. Server validates and stores it with an explicit status.
3. Caretaker sees the complaint and updates progress.
4. Resident reads the latest status after refresh.

This is the MVP wedge, not the complete SmartSociety product.

## AI hypothesis and boundary

AI may later reduce administrative effort by helping classify, summarize, prioritize, or draft responses to society work. The AI must remain optional, explainable, human-reviewed, and unable to silently change a final status, financial record, or access decision. No AI integration is claimed in the current working flow.

## Evidence available now

- Resident complaint submission was verified in the local browser flow.
- Caretaker complaint visibility was verified.
- `Pending` → `In Progress` → `Resolved` status transitions were verified.
- Resident read-back after reload was verified.
- Empty required-field validation was verified.
- Client production build passed.
- The current API test rerun is blocked by a local `mongodb-memory-server`/`mongod` `fassert` startup failure; this is an environment/test-runtime issue, not evidence that the API assertions passed.
- An exact duplicate complaint is currently accepted; duplicate prevention is an unresolved product decision.

## Riskiest assumptions

1. Residents will use a structured app instead of calling or messaging the caretaker.
2. Caretakers will keep complaint statuses current.
3. Society committees will value the workflow enough to adopt or pay for it.
4. A single society can be onboarded without creating privacy or authorization failures.
5. A human-reviewed AI assistant can save time without creating unsafe or misleading decisions.

## Validation plan

| Assumption | Small experiment | Signal to collect | Decision rule |
|---|---|---|---|
| Residents prefer visibility | Observe 5–10 residents using the complaint flow | Completion rate, repeat follow-ups, time to submit | Continue if most can submit without help and ask to see status |
| Caretakers maintain the queue | Run a short pilot with synthetic or approved pilot data | Time to acknowledge/update, stale complaints, comments from caretaker | Improve workflow before adding modules if updates are not maintained |
| Committees see value | Show the flow and interview society decision-makers | Willingness to pilot, objections, budget signal | Do not assume pricing until multiple interviews support it |
| Tenant isolation is trusted | Test two societies and attempt cross-society reads/updates | Unauthorized access attempts and results | Block expansion until cross-tenant access is impossible |
| AI is useful and safe | Compare human-only versus AI-assisted draft/classification | Correction rate, time saved, unacceptable suggestions | Keep AI optional and human-reviewed unless quality is consistently acceptable |

## Success measures for the first pilot

- At least one society or controlled pilot completes the complaint flow end to end.
- Most pilot residents can submit a complaint without assistance.
- Caretaker acknowledgement and status updates are visible to the resident.
- Repeat status-follow-up calls/messages decrease compared with the baseline used in the pilot.
- No cross-user or cross-society data exposure is observed.
- The pilot produces a decision to continue, revise the wedge, or stop before broader modules are built.

## What would falsify or change this hypothesis

- Residents do not return to check status or still prefer calls for the same issue.
- Caretakers do not update the queue, making the status view unreliable.
- Committees will not provide a pilot or see enough value to change current practice.
- Authentication, tenant isolation, or privacy requirements make the workflow unsafe to operate.
- AI assistance adds correction work or risk rather than saving time.

## Current decision

The complaint flow is a reasonable first prototype wedge, but SmartSociety is not yet validated as a complete AI-powered society-management business. The next responsible step is to fix test-runtime reliability, decide duplicate handling, validate the workflow with approved pilot users, and establish authentication and tenant isolation before adding new modules.

## Supporting repository evidence

- [Audience brief](audience-brief.md)
- [First user flow](docs/first-user-flow.md)
- [Product proof](product-proof.md)
- [Resident guide](docs/resident-guide-v2.md)
- [System architecture](docs/system-architecture.md)
- [Development roadmap](docs/development-roadmap.md)
- [Remaining work](docs/remaining-work.md)
