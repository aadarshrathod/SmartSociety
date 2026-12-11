# SmartSociety UI Check

**Test date:** 11 December 2026 (IST)  
**URL tested:** http://localhost:5173/  
**Testing method:** Computer Use in the browser, followed by a fresh-page reload check  
**Data policy:** Dummy/demo data only. No real personal data was entered.

## Test setup

- Resident account: **Asha Verma · A-101** (synthetic demo account)
- Caretaker account: **Ramesh Yadav** (synthetic demo account)
- Test complaint title: **UI test: water leakage**
- Test complaint description: **Dummy complaint for browser verification: water is leaking near the bathroom pipe.**
- The app already contained synthetic demo complaints before this run. Results below refer to the test complaint and explicitly note counts where they changed.

## Acceptance results

| # | Test case | Expected result | Actual result | Status |
|---|---|---|---|---|
| 1 | Resident submits a dummy complaint | Complaint is created and appears for the resident with `Pending` status. | The test complaint was created from Asha Verma's resident view. It appeared in **My complaints** with `Pending`, and the form cleared after submission. | **PASS** |
| 2 | Submit an empty complaint | Validation error appears and no complaint is created. | Clicking **Submit complaint** with both fields empty showed the browser validation message **“Please fill out this field.”** The complaint count stayed unchanged at that point. | **PASS** |
| 3 | Caretaker sees the submitted complaint | The submitted complaint appears in the caretaker dashboard. | The caretaker dashboard showed the A-101 complaint, title, description, reporter and current status. | **PASS** |
| 4 | Change status `Pending` → `In Progress` → `Resolved` | Caretaker can complete both status changes and the UI reflects each one. | The status dropdown changed the test complaint to `In Progress`, then to `Resolved`. The dashboard counters also updated. | **PASS** |
| 5 | Resident sees the updated status | Resident view shows the same complaint as `Resolved`. | Returning to the resident view showed **UI test: water leakage — Resolved**. | **PASS** |
| 6 | Reload and verify persistence | Complaint and latest status remain after a page reload. | After `tab.reload()`, the resident view still showed the test complaint with `Resolved` status. A second fresh Chrome reload also showed the saved records. | **PASS** |
| 7 | Duplicate submission prevention | Submitting the same complaint again is blocked, warned, or safely deduplicated. | The exact same title and description were submitted a second time. A second complaint was created with `Pending`; the resident list showed two identical test titles (one `Resolved`, one `Pending`). No duplicate warning or block appeared. | **FAIL** |

## Evidence screenshots

These app-only crops come from the earlier browser acceptance check described above. The originals are kept locally. The crops exclude the browser frame and the Codex sidebar.

- [Resident view overview](docs/ui-evidence/08-resident-overview.jpg)
- [Resident view showing saved status and duplicate records](docs/ui-evidence/09-resident-status-and-duplicate.jpg)
- [Alternate capture of the duplicate-submission check](docs/ui-evidence/09-resident-status-and-duplicate-alternate.jpg)
- [Caretaker complaint dashboard](docs/ui-evidence/10-caretaker-dashboard.jpg)
- [Empty complaint validation message](docs/ui-evidence/11-empty-validation.jpg)
- [Resident view after reload with saved complaints](docs/ui-evidence/12-reload-persisted.jpg)

## Bug / issue report

### Duplicate complaints are accepted

**Screen:** Resident Flow → Report a problem, Asha Verma · A-101  
**Steps:**

1. Submit `UI test: water leakage` with the dummy description.
2. Open the same resident form again.
3. Enter the exact same title and description.
4. Click **Submit complaint** again.

**Observed:** A second record was created immediately. The resident list showed the same title twice, with the original record `Resolved` and the second record `Pending`.  
**Impact:** Repeated taps or repeated follow-up calls can create duplicate work for the caretaker.  
**Suggested product follow-up:** Add a server-side duplicate rule or a clear “similar open complaint already exists” warning. The matching window and whether residents may intentionally reopen an issue remain unresolved business rules.

## Scope notes and remaining gaps

- This was a UI acceptance check of the complaint-only demo using synthetic accounts.
- The role switcher is a demo-account control; this run does not validate production authentication or authorization.
- No billing, payments, visitors, notices, or AI behavior was tested.
- No application code was modified during this test. Only this report and screenshot evidence files were added.

## Current browser rerun — 11 December 2026 (IST)

This is a fresh live-browser verification using a new synthetic record; the earlier duplicate-complaint failure above is preserved as the known open product issue.

- **Actual UI URL:** `http://localhost:5173/` (the observed Chrome tab included the harmless query suffix `?utm_source=chatgpt.com`).
- **Demo record:** `Live verification: tap leak 2026-12-11` with description `Synthetic verification record: water is leaking near the bathroom tap.`
- **Submission:** PASS — Asha Verma · A-101 created the record; it appeared as `Pending`, the resident count increased from 3 to 4, and the form cleared.
- **Caretaker visibility:** PASS — Ramesh Yadav's dashboard showed the new A-101 complaint, description, reporter, and `Pending` status.
- **Status update:** PASS — caretaker changed `Pending` → `In Progress` → `Resolved`; the dashboard counters changed accordingly.
- **Resident read-back:** PASS — switching back to Resident showed the same record as `Resolved`.
- **Invalid input:** PASS — clicking Submit with both required fields empty kept the resident count at 4 and focused the required title field; no complaint was created.
- **Reload persistence:** PASS — after a page reload, the resident list still contained 4 records and the live verification record remained `Resolved`.
- **Code changes:** None. The core complaint workflow was already complete, so no smallest-step implementation change was needed.

### Current-run screenshot availability

The five local JPG captures for this rerun show the Codex conversation and offer no usable app-only frame. This rerun is documented by the written results above. The [app-only screenshots](#evidence-screenshots) illustrate comparable states from the earlier browser acceptance check.

### Remaining gaps confirmed by source and verification

- Duplicate-complaint policy is still undecided; the earlier exact-duplicate test remains **FAIL**.
- Demo account switching is not production authentication; server-side production authorization and multi-tenancy are not implemented.
- The local fallback database is ephemeral unless `MONGODB_URI` points to persistent MongoDB; records created in this run are demo data.
- Billing/payments, visitors, notices/notifications, attachments, categories, priorities, assignment, history/audit timeline, AI, and production operations remain out of scope or unverified.

