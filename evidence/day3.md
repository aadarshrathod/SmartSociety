# SmartSociety Day 3 backup and recovery

**Date** 16 December 2026 IST

**Result** The archive restored successfully into a separate MongoDB instance. Both collections, all 9 documents, collection options and all 6 indexes matched the live source.

## Backup and source

| Item | Value |
| --- | --- |
| Source | `smartsociety` on `smartsociety-local-mongo-1` |
| Capture window | 13:52:44.924–13:52:45.073 IST |
| Archive | `C:\Users\LENOVO\AppData\Local\SmartSociety\backups\20261216t082243z-1e2a1063\smartsociety-20261216t082243z.archive.gz` |
| Size | 1,380 bytes |
| SHA-256 | `b028053d6e43a536c913902cd366220c1e5b6ed9abfef9a86e766fc30f1760cc` |
| Runtime and tools | MongoDB 8.0.40 and MongoDB Database Tools 100.20.1 |
| Archive format | Compressed BSON logical dump with collection options and index definitions |

`mongodump --db=smartsociety --gzip --archive` used the existing scoped MongoDB account. Its password went to the tool through stdin as configuration. The archive includes complaint records and app-user password hashes. MongoDB server users and roles, JWT signing material and demo login credential files are outside the archive. Gzip supplies compression only. The backup folder has a protected NTFS ACL, and the archive grants access to the Windows owner, SYSTEM and local Administrators. Host disk encryption was unverified. This is one on-device copy. [MongoDB dump format and scope](https://www.mongodb.com/docs/database-tools/mongodump/)

The source is a standalone MongoDB instance. The two source comparisons around capture and the third after restore returned identical fingerprints. Those observations do not establish an atomic point-in-time snapshot under concurrent writes.

## Restore verification

The full comparison restored to `smartsociety_restore_day3_20261216_082454` in a fresh MongoDB 8.0.40 container. It used `--network=none`, no published ports, and separate tmpfs mounts for both database paths. The archive was mapped from `smartsociety.*` to the empty test namespace. `mongorestore` exited `0` with **9 restored and 0 failed**, and the archive SHA-256 matched again after restore. [MongoDB namespace restore options](https://www.mongodb.com/docs/database-tools/mongorestore/)

| Collection | Original / restored docs | Original / restored indexes | Raw BSON SHA-256 on both sides |
| --- | ---: | ---: | --- |
| `complaints` | 6 / 6 | 5 / 5 | `6e2864efd01a0a83a5e9dea647e9ef92e08ef2420ee00d883260b285dca27ff4` |
| `users` | 3 / 3 | 1 / 1 | `3a53a97ffc930a7f07979c923bd20c22e8d6d8531d432711f0d5f6a54bee570b` |

The verifier hashed raw BSON documents in ascending `_id` order, including all stored fields and BSON types. It also hashed collection options and index definitions in canonical Extended JSON, sorted indexes by name, and preserved the ordering of compound index keys. The metadata hashes matched for `complaints` (`683039adfec27d6616699e4ea45d8fc3023854e0d95628de5ec4ea609c84d72c`) and `users` (`18e1b4244fe2b3c8066f9e0ba0b05cad7d4027532b49483d8ab92e58b78a4bb7`). MongoDB's collection UUIDs were outside the comparison.

The first isolated attempt used a 128 MiB data tmpfs and did not become ready. The 512 MiB attempt returned exit `1` even though the document summary showed 9 inserted. Both failed attempts were discarded. With 1,536 MiB of data tmpfs capacity, the full comparison passed and the recovery commands below also passed in a second isolated restore. Both successful test containers were removed after verification.

After the drill, both live containers retained their original IDs and start times and were healthy with zero restarts. The source retained `smartsociety-local_mongo-data` at `/data/db` and `988c19923331175aa0f5a0123540dd290ee0c57bbaf58507420f2412b854cac6` at `/data/configdb`. Both volumes retained their 15 December 2026 creation timestamps. The live probes read data only. The repository change for this task is this report.

## Security and access

| Check | Observed result |
| --- | --- |
| Database exposure | MongoDB authentication enabled. MongoDB has no published host port. The app runs as UID 1000 and is published on `127.0.0.1:5080` using local HTTP. |
| MongoDB access | The live app account has only `readWrite@smartsociety`. Its source read succeeded. A read without credentials, the app account's other-database read and its admin `usersInfo` request each returned MongoDB code `13`. |
| Provisioning access | The only other MongoDB principal was `smartsociety-user-admin` with `userAdminAnyDatabase@admin`. Direct complaint reads were denied. The account can administer users and grant roles, so its password is privileged. |
| JWT and app permissions | Missing and invalid bearer tokens returned `401`. Both demo roles signed in and profiles omitted password hashes. The Resident saw only their 3 complaints and received `404` for another Resident's complaint. The Caretaker saw 6 complaints within the account's society. Login responses included the rate-limit policy. A second live society was outside this check. |
| Credential exposure scan | Exact values for all 6 generated credentials had zero matches in 60 Git-visible worktree text files, local Git history patches or the sampled logs. The logs also had zero JWT-shaped strings. The scan covered the current credential values and local Git refs. |
| Credential file permissions | **Open finding.** Each of the four host credential files grants inherited read access to `CodexSandboxUsers`. The app receives the database password and JWT key through read-only file mounts, but both mounts showed mode `0777` inside the app container. No direct password, JWT secret or MongoDB URI variable was set in the running app. |

Record the broader local read access as a credential exposure risk. Review the host ACL and container file access with the owner before using sensitive accounts or data. Any credential rotation or ACL change requires a separate maintenance action. [Existing SmartSociety security runbook](module20-security.md) · [Docker Compose file secrets](https://docs.docker.com/compose/how-tos/use-secrets)

## Health, errors, latency and spend

- The app and MongoDB were healthy. `GET /` returned `200` with the SmartSociety page. `GET /api/health` returned `200` and `database: connected` before and after the drill. The live checks recorded 68 responses with `200`, two expected `401` and one expected `404`. There were zero `5xx` responses in the sample.
- The preceding 60 minutes of container logs contained two app lines with zero app error markers, and 12,418 MongoDB lines with zero error or fatal severity events. MongoDB logged nine warnings covering deprecated parameters, host tuning and a pre-auth connection limit adjustment. These are local Docker logs and the app has no complete HTTP request log.
- The Windows C drive had about **80 MiB** free at the security scan. Check host disk capacity before additional backups or Docker image pulls.
- **API spend** Checked app and client code, dependency manifests, Compose settings and provider-related environment variable names in the running app. The frontend calls the local API and the backend uses the local MongoDB. No metered API integration or usage meter was identified. No provider billing ledger was available, so account-level billed spend was unverified.

Latency was measured around 13:55 IST from the Windows host over loopback, using one HTTP client, sequential requests and full response reads. The first health and list calls were excluded from the 30-sample sets. Percentiles use nearest rank.

| Route | Samples | Min | p50 | p95 | Max |
| --- | ---: | ---: | ---: | ---: | ---: |
| `GET /api/health` | 30 | 1.72 ms | 1.91 ms | 2.21 ms | 2.24 ms |
| `GET /api/complaints`, authenticated Caretaker | 30 | 3.48 ms | 3.96 ms | 4.42 ms | 4.99 ms |

Single sign-ins took 206.05 ms for the Resident and 191.62 ms for the Caretaker. These timings describe one local workstation under light load.

## Recovery runbook

### Rehearse on the same workstation

Run in PowerShell 7 with access to the Docker Desktop Linux engine. The script checks the archive checksum, creates a fresh test container, restores into a unique test database and removes that test container after inspection. The MongoDB image ID below is local to the workstation. Its recorded repository digest is `mongo@sha256:a41c17abd625b1417858c7c316906cf295f219a8d2fa19340b96be04b3233908`.

```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$archive = Join-Path $env:LOCALAPPDATA 'SmartSociety/backups/20261216t082243z-1e2a1063/smartsociety-20261216t082243z.archive.gz'
$expected = 'b028053d6e43a536c913902cd366220c1e5b6ed9abfef9a86e766fc30f1760cc'
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -cne $expected) { throw 'Backup checksum mismatch.' }
$image = 'sha256:a41c17abd625b1417858c7c316906cf295f219a8d2fa19340b96be04b3233908'
$stamp = [DateTime]::UtcNow.ToString('yyyyMMddHHmmssfff')
$name = "smartsociety-day3-runbook-$stamp"
$testDb = "smartsociety_restore_$stamp"
$id = docker run --detach --pull=never --name $name --network=none --tmpfs /data/db:rw,size=1536m --tmpfs /data/configdb:rw,size=64m $image mongod --bind_ip 127.0.0.1
if ($LASTEXITCODE -ne 0 -or $id -notmatch '^[a-f0-9]{64}$') { throw 'Could not create isolated MongoDB.' }
try {
    $ready = $false
    for ($attempt = 0; $attempt -lt 15; $attempt++) {
        docker exec $id mongosh --quiet --eval 'if (!db.adminCommand({ping:1}).ok) quit(1)' 2>$null
        if ($LASTEXITCODE -eq 0) { $ready = $true; break }
        Start-Sleep -Seconds 1
    }
    if (-not $ready) { throw 'Isolated MongoDB did not become ready.' }
    docker exec $id mongosh --quiet --eval "if (db.getSiblingDB('$testDb').getCollectionNames().length) quit(1)"
    if ($LASTEXITCODE -ne 0) { throw 'Test database is not empty.' }
    docker cp $archive ($id + ':/tmp/smartsociety.archive.gz')
    if ($LASTEXITCODE -ne 0) { throw 'Could not copy the archive to the test container.' }
    $restoreLog = @(docker exec $id mongorestore --host=127.0.0.1 --gzip --archive=/tmp/smartsociety.archive.gz '--nsInclude=smartsociety.*' '--nsFrom=smartsociety.*' "--nsTo=$testDb.*" --stopOnError 2>&1)
    if ($LASTEXITCODE -ne 0) { throw 'mongorestore failed.' }
    $restoreLog | ForEach-Object { $_.ToString() } | Select-String -Pattern 'document\(s\) restored successfully'
    docker exec $id mongosh --quiet --eval "const d=db.getSiblingDB('$testDb'); printjson({database:d.getName(), complaints:d.complaints.countDocuments(), users:d.users.countDocuments(), complaintIndexes:d.complaints.getIndexes().length, userIndexes:d.users.getIndexes().length});"
    if ($LASTEXITCODE -ne 0) { throw 'Restored database checks failed.' }
} finally {
    docker rm --force $id | Out-Null
    if ($LASTEXITCODE -ne 0) { Write-Warning 'The isolated test container could not be removed.' }
}
```

Expect exit `0` from `mongorestore`, 9 restored documents and zero failures. The runbook spot check prints 6 complaints, 3 users, 5 complaint indexes and 1 user index. For a full comparison, enumerate collections, sum their document counts, hash sorted raw BSON and compare collection and index metadata with the table above.

### Recover to a replacement instance

1. Verify the archive SHA-256. Provision a **new** empty, authenticated, persistent MongoDB instance using the tested MongoDB version or verified compatible tooling. Keep the existing instance and mounted volumes available for rollback.
2. Establish the MongoDB provisioning and scoped application accounts through the [security runbook](module20-security.md). Supply the MongoDB credentials, JWT key and demo credential files through protected storage separately. Use the dump to recover the app's user records.
3. Run `mongorestore --gzip --archive=<path> --nsInclude='smartsociety.*' --stopOnError` against the authenticated **replacement** endpoint, using a restore account authorized for that empty database. Verify the endpoint, database and checksum before execution. The app should continue to use its original endpoint until the restore is validated.
4. Compare document fingerprints, counts, options and indexes. From the recovery environment, verify `/api/health`, both login roles and complaint read-back before handing off. Switch the application connection only during an approved recovery window after accepting those checks.

A repeatable backup schedule, an encrypted off-device copy and an application cutover were outside this local drill.
