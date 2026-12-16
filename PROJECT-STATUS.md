# SmartSociety project status

**Updated 16 December 2026 (IST).** SmartSociety is a local complaint-management MVP for Residents and Caretakers. Actual deployment is pending.

| Area | Status | Evidence |
| --- | --- | --- |
| Complaint workflow | Locally verified | Resident submission and read-back, Caretaker status updates, Resident ownership and society-scoped access. [Resident guide](docs/resident-guide-v2.md) · [Security verification](evidence/module20-security.md#verification-and-results) |
| Authenticated Docker Compose | Locally verified | JWT sign-in, authenticated MongoDB with scoped app credentials, and synthetic complaint persistence through restart and recreation. The 16 December evidence records 10 passing API tests, a successful client build, and clean npm audits from that run. [Module 20 security verification](evidence/module20-security.md) |
| IIST Module 20 deployment plan | Documentation complete | The plan covers VPS and Dokploy ownership, Docker Compose, MongoDB, Cloudflare DNS, custom-domain HTTPS, phone acceptance, and release rollback and recovery. [Deployment plan](deployment.md) |
| VPS release and live evidence | Pending | VPS/Dokploy target, approved hostname and DNS, deployed commit/image, HTTPS and phone smoke test, off-VPS backup, restore rehearsal and rollback drill remain pending. Live URL pending. [Module 20 acceptance checks](deployment.md#module-20-live-acceptance-and-evidence) |

The open product decision is how to handle duplicate complaints. Account lifecycle, society administration, billing, visitors, notices, and AI remain planned. [Earlier UI check](ui-check.md) · [Roadmap](docs/development-roadmap.md)
