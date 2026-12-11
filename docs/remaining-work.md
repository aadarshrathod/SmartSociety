# Remaining Work

These items are still open after the 11 December 2026 setup check.

## Blocking or immediate

- Decide the duplicate-complaint policy and add a server-side rule plus tests.
- Fix or replace the Windows `mongodb-memory-server` test runtime; the current binary exits with an internal `fassert` before the two API tests can run.
- Add a reliable CI test database path and make the API test suite green in a clean environment.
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

- Add production deployment configuration, secrets management, backups, monitoring, logs, health checks, and rollback.
- Add a production smoke test and security/audit coverage before calling any planned module complete.

## Deadline note

The requested deadline was 6 December 2026 at 4:00 PM IST. The current date is 11 December 2026, so this deadline has passed; no claim of on-time submission is made here.
