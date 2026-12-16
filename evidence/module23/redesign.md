# SmartSociety dashboard redesign

16 December 2026 (IST)

## Reference and credits

The redesign adapts 11x’s large serif headings, deep teal and muted pastels, pill-shaped controls, softly bordered cards and generous spacing. SmartSociety’s forest green and existing mark set the visual identity. The interface uses Georgia for display text, the existing system sans-serif stack for controls and a CSS pattern drawn from the SmartSociety mark. The reference served as visual guidance. The app bundles zero third-party assets from the reference. [11x.ai](https://11x.ai/) · [GradientDeck’s 11x DESIGN.md](https://ui.gradientdeck.com/styles/11x#notes)

## Changed files

| File | Change |
| --- | --- |
| [client/src/App.jsx](../../client/src/App.jsx) | Added a focusable **Track my complaints** shortcut and a clearly labelled Caretaker queue. Grouped report details and status controls within each card. Kept the existing sign-in, submit, refresh and confirmed status-save behavior. |
| [client/src/styles.css](../../client/src/styles.css) | Applied the shared palette and serif hierarchy, pill actions, responsive cards and status counters. Kept visible focus indicators and at least 44 CSS px control height across the checked widths. |

The two client files above are the application changes. Hashes of the backend source, server manifest and configuration, setup scripts and Docker files matched their starting values. Verification used synthetic accounts and a disposable MongoDB instance.

## Screenshots

| View | Desktop · 1440 × 900 | Phone emulation · 390 × 844 |
| --- | --- | --- |
| Resident | [Form and complaint tracking](redesign/resident-desktop.png) | [Complaint form](redesign/resident-mobile.png) · [Resolved complaint after refresh](redesign/resident-mobile-tracking.png) |
| Caretaker | [Queue with a status selected](redesign/caretaker-desktop.png) | [Queue after saving In Progress](redesign/caretaker-mobile.png) |

[Sign-in](redesign/sign-in-desktop.png) · [Keyboard focus](redesign/keyboard-focus.png) · [Form validation](redesign/resident-validation.png) · [Submitted complaint](redesign/resident-submitted.png) · [Saved resolution](redesign/caretaker-status-saved.png)

## Verification

| Check | Result |
| --- | --- |
| Desktop keyboard | Signed in, used the skip and tracking links, verified visible focus and tab order, and submitted a valid complaint. Blank and whitespace input focused the first invalid field and sent zero POST requests. |
| Resident → Caretaker → Resident | Live POST returned `201` and showed `Pending`. Selecting a different status left the saved badge untouched until Save. Both PATCH requests returned `200`, the Caretaker counts updated, and Resident refresh and reload showed `In Progress` and `Resolved`. |
| Phone emulation | Completed the same flow at 390 × 844 CSS px in Chrome’s touch context. Both dashboards fit at 320, 390, 530, 680, 681, 768, 1024 and 1440 CSS px. |
| Recovery and isolation | An injected refresh `503` kept the last loaded list visible and a live retry cleared the error. A separate Resident saw only their own complaint. Keyboard sign-out cleared the session and returned focus to sign-in. |
| Build and API | The Vite production build passed. All 10 existing API tests passed, including role, ownership and society isolation. |

Browser checks ran in headless Chrome 158 on Windows against the local Vite proxy, Express API and MongoDB 7.0.24. The phone check used emulation. Physical devices and screen-reader sessions were outside this run.

[Browser assertion log](redesign-browser.txt) · [Production build log](redesign-build.txt) · [API suite log](redesign-api.txt)
