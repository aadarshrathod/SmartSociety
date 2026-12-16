# SmartSociety complaint UI verification

The [11x-inspired dashboard redesign](redesign.md) has its own source credits, changed files, screenshots and verification logs. The report below records the earlier Module 23 UI pass.

16 December 2026 (IST). Headless Chrome 158 on Windows used the existing Vite client and Express API with a disposable MongoDB 7.0.24 database and synthetic accounts. The two browser runs used the same seed records for the before and after views. Each screenshot shows the app viewport. The desktop viewport was 1440 × 900, and the mobile viewport was 390 × 844.

## Before and after

| View | Before | After |
| --- | --- | --- |
| Desktop sign-in | [Screenshot](before/sign-in-desktop.png) | [Screenshot](after/sign-in-desktop.png) |
| Desktop resident | [Screenshot](before/resident-desktop.png) | [Screenshot](after/resident-desktop.png) |
| Mobile resident | [Screenshot](before/resident-mobile.png) | [Screenshot](after/resident-mobile.png) |
| Desktop caretaker | [Screenshot](before/caretaker-desktop.png) | [Screenshot](after/caretaker-desktop.png) |
| Mobile caretaker | [Screenshot](before/caretaker-mobile.png) | [Screenshot](after/caretaker-mobile.png) |

## Real browser workflows

- The desktop resident used the keyboard to reach sign-in and submit the complaint form. Invalid credentials returned a real HTTP 401. A title containing only spaces and an empty description showed field errors, focused the title and sent zero complaint requests. [Keyboard focus](states/keyboard-focus.png) · [Sign-in error](states/sign-in-error.png) · [Invalid complaint](states/invalid-complaint.png)
- A real `POST /api/complaints` returned HTTP 201. The resident saw the complaint appear as `Pending`, the form cleared and submission was confirmed. The caretaker found the same complaint after Refresh, selected `In Progress` with the keyboard, and confirmed the selection with **Save status**. The resident saw `In Progress` after Refresh and `Resolved` after reload. The caretaker’s totals changed with the saved statuses, and the final PATCH returned a resolution timestamp. [Resident success](states/resident-success.png) · [Caretaker success](states/caretaker-success.png)
- A second complaint completed the same flow with 390 px touch emulation. The resident tapped Submit, the caretaker tapped Save for both status changes, and the resident tapped Refresh and saw `Resolved`. A separate signed-in resident saw only their own seeded complaint. Sign-out cleared the session and restored focus to the sign-in screen. Both role views fit without horizontal overflow at 320, 390, 680, 768, 1024 and 1440 CSS pixels. [Mobile read-back](states/mobile-read-back.png)

## Loading, empty and recovery checks

The browser harness delayed or intercepted specific calls below. Retries went through the real local API. The failure and empty fixtures exercised UI behavior without changing the server or demo data.

| Condition | Observed behavior | Capture |
| --- | --- | --- |
| Delayed initial list, then HTTP 503 | Loading appeared first. The error provided **Retry**. Retry loaded actual complaints and restored main-content focus. | [Loading](states/initial-loading.png) · [Load error](states/initial-load-error.png) |
| Successful empty-list response | Resident and caretaker each saw a role-specific empty state. Caretaker counts were all zero. | [Resident](states/resident-empty.png) · [Caretaker](states/caretaker-empty.png) |
| Complaint POST returned HTTP 503 | The resident kept both fields and saw **Retry submission**. Retry returned 201. Pressing Enter again during the pending request sent zero additional POSTs. | [Failed submission](states/resident-failed-save.png) |
| Status PATCH returned HTTP 503 | The saved badge stayed at `Pending`. The selected `In Progress` draft remained available for **Retry save**. Retry returned 200 and updated the badge and counts. | [Failed status save](states/caretaker-failed-save.png) |
| Refresh returned HTTP 503 | The last loaded complaint list stayed visible. A successful Refresh cleared the error. A separate delayed, stale list response preserved the concurrently confirmed `Resolved` status. | [Refresh error](states/list-refresh-error.png) |

## Results and limits

- Browser assertions passed with no uncaught page errors. The browser log records the two created complaint IDs. [Browser assertion log](browser-results.txt)
- `npm test --prefix server` passed 10 of 10 tests, including ownership, society isolation and status read-back. An earlier attempt hit a full Windows system drive before MongoDB started. The completed run placed the temporary database files on `D:`. [API suite log](api-results.txt)
- `npm run build --prefix client` passed. [Build log](build-results.txt)
- The mobile run used Chrome emulation. Physical devices, other browser engines and assistive-technology sessions were outside this run.
- Duplicate-complaint policy remains open. The form prevents repeated submits while one request is pending. If a connection drops before the save result arrives, the resident is prompted to refresh the list before trying again.
