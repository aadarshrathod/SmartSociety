# SmartSociety Day 2 verification

**Date** 14 December 2026 (IST)

**Scope** Local complaint-only MVP on the Windows host, using synthetic demo data.

**Worktree tested** `main` at `33db82bd2cc5fabf703a3e961796b2b590b93329` (`Update project branding and readiness documentation`). The local tracking ref `origin/main` resolved to the same commit. The working tree already contained the uncommitted startup fix in [server.js](../server/src/server.js). No feature code changed during the Day 2 verification and documentation pass. No commit or push was made.

## Browser and data checks

Chrome used [the local Vite app](http://127.0.0.1:5173/) on the normal Windows host. The new synthetic record was **Day 2 QA 2026-12-14 - Stairwell light**, with the description “Synthetic test only: the stairwell light flickers on the first landing.”

| Check | Observed result | Outcome |
|---|---|---|
| Empty form | In the resident view, Submit focused the required title field. Chrome reported “Please fill out this field.” The visible complaint count stayed at 3. | PASS |
| Whitespace title | A title of three spaces and a filled description returned “Title is required.” on the form. The count stayed at 3. A separate direct API submission returned HTTP `400` with the same message and wrote zero matching documents. | PASS |
| Complaint creation | Asha Verma, room A-101, submitted the synthetic record. It appeared once with `Pending`, the count increased from 3 to 4, and both fields cleared. | PASS |
| Caretaker update | Ramesh Yadav saw the same record and changed it to `In Progress`, then to `Resolved`. After each update, the card and status selector both showed the new status. | PASS |
| Resident reload | The record showed `Resolved` after an actual Chrome reload. A second reload, measured after the Resident view loaded on both sides, showed 4 → 4 records and exactly one card for the test complaint. | PASS |
| MongoDB save and API read-back | The Node MongoDB driver returned `ping.ok = 1`. The collection contained exactly one matching document, `6b1fc5208937dd1316a00940`, with room `A-101`, status `Resolved`, `updatedBy: caretaker-1` and `resolvedAt: 2026-12-14T10:29:58.956Z`. A resident GET for that ID through the Vite proxy returned HTTP `200` and the same status. | PASS |

The first pre-reload count was sampled before explicitly waiting for the Resident heading and showed 5 → 4. The test card itself persisted on that reload. The measured count check above uses the settled Resident view on both sides.

## Backend connectivity fix

- Before the fix, Windows showed an API listener on `5000` inside the Codex AppContainer. The host timed out connecting to `localhost`, `127.0.0.1` and `::1` on that port. Vite was serving the page but returned HTTP `500` for API requests and logged `AggregateError [ETIMEDOUT]`.
- The confirmed old SmartSociety processes were stopped. The API, its temporary MongoDB child, and Vite were started on the normal Windows host, with the API on `5000` and Vite on `5173`. No Windows security settings changed. Direct API health and proxied health both returned HTTP `200` with `"database":"connected"` during the fix and the Day 2 rerun.
- [The startup patch](../server/src/server.js#L13) waits for the HTTP bind to succeed before logging that the API is listening. A bind failure goes through startup error handling and closes MongoDB. An actual second launch with port `5000` occupied printed `EADDRINUSE: address already in use :::5000`, exited with code `1`, and printed no success message. The original API and Vite proxy still passed health after the check.

## Commands and results

The approved host launch used PowerShell `Start-Process` with the following Node commands, working directories and redirected logs:

```powershell
# Working directory: server
node src/server.js
# Working directory: client
node node_modules/vite/bin/vite.js --host 127.0.0.1 --strictPort
```

| Command or check that ran | Result |
|---|---|
| `Get-NetTCPConnection -State Listen` and `Get-CimInstance Win32_Process` | Confirmed host owners for `5000` and `5173` and the API's loopback MongoDB child. |
| `curl.exe --noproxy '*' -fsS http://127.0.0.1:5173/api/health` | `ok: true`, `database: connected`. |
| `node --input-type=commonjs - <MongoDB port>` with a PowerShell here-string piped to stdin | Node `fetch` checked `GET /` on Vite, direct and proxied `GET /api/health`, the resident's proxied `GET /api/complaints/<id>`, and a direct `POST /api/complaints` with a whitespace title. The script used the installed MongoDB driver for `ping`, document lookup and a count of rejected-input records. Results are above. |
| `node src/server.js` in `server` while `5000` was occupied | Earlier on 14 December, reproduced `EADDRINUSE` and verified exit code `1` with no startup-success output. |
| `npm test --prefix server` | **2 passed, 0 failed** on the Windows host with a separate temporary MongoDB. Covered the resident-to-caretaker flow and rejection of resident status updates. |
| `npm run build --prefix client` | Vite `7.3.8` built the production bundle successfully. |
| `node --check server/src/server.js` and `git diff --check` | Both passed. |
| `git status --short --branch`, `git rev-parse HEAD`, `git rev-parse origin/main`, `git remote get-url origin` | Verified the current branch, commit, local tracking ref and configured remote. |

To run manually from the repo root, open two normal Windows PowerShell terminals and run `npm run dev --prefix server` and `npm run dev --prefix client -- --strictPort`. An existing listener should be identified before stopping it. Full setup instructions are in the [startup brief](../audience-brief.md#5-run-instructions).

## Repository visibility and secrets checks

- **GitHub visibility was PUBLIC.** The unauthenticated [GitHub repository API](https://api.github.com/repos/aadarshrathod/SmartSociety) returned `visibility: public`, `private: false`, and `default_branch: main`. The GitHub connector independently returned `public` for the same repository. The [11 December readiness note](../readiness-note.md) recorded it as private at that time. No visibility settings were changed.
- `gh repo view aadarshrathod/SmartSociety --json nameWithOwner,visibility,isPrivate,defaultBranchRef` returned HTTP `401`. Verification succeeded through the unauthenticated REST endpoint and the connector.
- `git check-ignore -v` confirmed the ignore rules for root/server `.env`, client `.env.local`, the local MongoDB binary and the client build directory. `git ls-files` showed only `server/.env.example` among the checked env/key file names. A pattern-based `git grep -I -l -E` scan of tracked text at `HEAD` found no matches for the tested common credential formats. This was a limited snapshot check. Git history and other credential formats were outside that scan.

## Known issues and limits

| Severity | Issue | Status |
|---|---|---|
| High | GitHub repository differs from the recorded private status. | Open. Current visibility is verified public. |
| High during the incident | AppContainer loopback isolation blocked the local API. | Resolved for this Windows host run. Both local health routes and the browser flow passed. |
| Medium | Backend could print a success message on a failed port bind. | Fixed in the local worktree. Occupied-port regression check passed. |
| Medium | Exact duplicate submissions can add duplicate work. | Open. Reproduced on 11 December in [ui-check.md](../ui-check.md). Day 2 did not repeat the duplicate case. Blocking, warning, or intentional reopening still needs a product decision. |
| Medium for data retention | Without `MONGODB_URI`, the API uses `mongodb-memory-server`. | Expected demo limitation. Reload keeps records while the same API/database process is running. Stopping that process discards those records. Durable restart and backup behavior were not tested. |
| High before any pilot with real users | Synthetic account switching provides no production login. | Open. Production authorization and tenant isolation were not verified. |

The earlier Windows `mongod` `fassert` failure is recorded in [setup-check.md](../setup-check.md). It did not recur in this host test run. CI, external MongoDB, production deployment, and a real-user pilot were outside the Day 2 checks.

## Day 3 next steps

1. Confirm the intended GitHub visibility. If it should be private, the repository owner can restore private visibility and verify it through an authenticated check. Review repository history for secrets if the public exposure was unintended.
2. Decide whether exact duplicate complaints should be blocked, warned about, or treated as an intentional reopen. Implement the chosen rule on the server and add a regression test after approval.
3. Establish a clean, repeatable MongoDB test runtime and add an automated occupied-port startup regression. If the pilot needs data to survive restarts, configure a dedicated persistent MongoDB and verify restart read-back with synthetic data.
4. Follow the [development roadmap](../docs/development-roadmap.md) and verify real authentication and tenant isolation before using real resident data.
