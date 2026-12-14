# Remaining Work

Updated 14 December 2026 after the [Day 2 verification](../evidence/day2.md). The complaint flow passed in Chrome, with MongoDB read-back, validation, both API tests, and the client build verified on the Windows host.

## Blocking or immediate

- Decide the duplicate-complaint policy and add a server-side rule plus tests.
- Confirm the intended GitHub visibility. On 14 December the GitHub REST API reported `public`, which differs from the earlier private status. Change visibility only after owner approval.
- Reproduce the API test pass in a clean test environment. The 11 December Windows `mongod` `fassert` error did not recur in the 14 December host run.
- Add a reliable CI test database path and make the API test suite green in a clean environment.
- Add an automated regression for an occupied API port. The local startup fix passed a live bind-conflict check on 14 December.
- Supply the actual owned domain name, check availability/purchase, configure DNS and HTTPS, and replace the `your-domain.com` placeholders in `domain-plan.md`.

## Product and security

- Replace the demo role switcher with real authentication and server-side authorization.
- Add society/room data and enforce tenant isolation.
- Add audit/history records for status changes.
- Resolve the requirements and business decisions in the founder-discovery, product-requirements, and roadmap documents.

## Planned modules

- Billing and manual UPI review.
- Caretaker assignment and operational workflow.
- Notices and notifications.
- Visitors.
- Human-reviewed, optional AI features.

## Operations

- Add production deployment configuration, persistent MongoDB, secrets management, backups, monitoring, logs, health checks, and rollback. Verify restart read-back with synthetic data if needed for the pilot.
- Add a production smoke test and security/audit coverage before calling any planned module complete.

## Deadline note

The requested deadline of 6 December 2026 at 4:00 PM IST has passed.
