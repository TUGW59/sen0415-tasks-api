# SEN0415 Advanced Web Programming — Assignment 5: Tasks API

**Student:** TUGCE TOPUZ — 2200004231

**Repository:** https://github.com/TUGW59/sen0415-tasks-api

> **Verified on 30 November 2026: 44/44 local tests passed.** Deno format, lint and
> type-check passed; seed created two demo users and 20 tasks exactly once; 16 real HTTP
> responses were captured with passwords and JWTs redacted. Commit `93c55b5` has six
> repository commits in its history, and GitHub Actions CI passed on that commit.

## Run the project

Requirements: **Deno 2**. Node.js, `npm install`, Docker and a frontend are not needed for
the required backend API.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Set a strong JWT_SECRET and choose a local database file, e.g. tasks_migrated.db
# Set PORT=8001 if port 8000 is occupied.
deno fmt --check
deno lint
deno task check
deno task test
deno task dev
```

Open `http://localhost:8001/health` if `PORT=8001`. The app applies Drizzle migrations at
startup; keep any old unversioned `tasks.db` separate. **Never commit `.env`, `*.db`,
access tokens or passwords.**

## Design and security decisions (R2–R6, R8)

- `users`: unique normalized e-mail, bcrypt password hash, role (`user` or `admin`),
  created-at timestamp. `sessions` is a supplied starter table; **Bonus 7 replaces
  session-token authentication with signed, expiring JWTs**.
- `tasks`: owner (`user_id` foreign key), title, constrained status and priority,
  created-at timestamp and nullable `deleted_at` for soft deletion. SQL and Drizzle schema
  are versioned in `drizzle/` with three migrations (`0000`, `0001`, `0002`).
- `POST /auth/register` stores a bcrypt hash and atomically inserts a welcome task.
  `POST /auth/login` returns a one-hour HS256 JWT. Public requests cannot choose a role.
- Task SELECT/UPDATE/DELETE statements filter on authenticated `userId`. A foreign task
  returns **404**, not 403, to avoid disclosing that another user's record exists.
- Strict Zod schemas validate JSON bodies, statuses, priorities, IDs and query keys.
  Failure responses contain an `error` string; validation errors include `issues`.
- List pagination defaults to `page=1`, `limit=20`, maximum `limit=100`. The `total` count
  uses the same owner/status/deleted filters but does not depend on the page.
- All API interactions are backend-first; `ui/` is the instructor's optional React client.

## HTTP routes

| Method | Path                     | Purpose                                 |
| ------ | ------------------------ | --------------------------------------- |
| GET    | `/health`                | Basic health check                      |
| POST   | `/auth/register`         | Register an account                     |
| POST   | `/auth/login`            | Get a JWT                               |
| GET    | `/api/tasks`             | Owned tasks, filter and pagination      |
| POST   | `/api/tasks`             | Create a task                           |
| GET    | `/api/tasks/:id`         | Read one owned task                     |
| PUT    | `/api/tasks/:id`         | Update an owned task                    |
| DELETE | `/api/tasks/:id`         | Soft-delete an owned task               |
| POST   | `/api/tasks/:id/restore` | Restore a deleted task (B2)             |
| GET    | `/api/me/summary`        | Counts per status in one SQL query (B3) |
| GET    | `/api/admin/users`       | Admin-only user listing (B9)            |
| GET    | `/healthz`, `/readyz`    | Liveness and database readiness (B11)   |

## API with curl: real command examples and actual outputs (R8)

Run the API in one terminal and `deno task evidence` in another. That command makes
**actual HTTP calls** against `http://localhost:8001` (override via `EVIDENCE_BASE_URL`),
creates a unique test account, then replaces the marked section below with the **real
status codes and JSON response bodies**. The accompanying curl commands are reproducible
templates; passwords and JWTs are redacted on purpose. Never paste a real JWT or password
in a public repository.

<!-- LIVE_HTTP_EVIDENCE_START -->

### Verified live API responses (auto-generated; credentials redacted)

Captured using live HTTP fetch against `http://localhost:8001`. Commands below are
reproducible curl templates; the displayed status codes and JSON bodies are the actual
server responses. Replace `<TOKEN>` and `[REDACTED]` with your own credentials before
replaying.

#### Health — HTTP 200

```powershell
curl.exe -i -X GET "http://localhost:8001/health"
```

```json
{
  "ok": true
}
```

#### Register — HTTP 201

```powershell
curl.exe -i -X POST "http://localhost:8001/auth/register" -H "Content-Type: application/json" --data-raw '{"email":"evidence-d1fe7e79@example.test","password":"[REDACTED]"}'
```

```json
{
  "id": 3,
  "email": "evidence-d1fe7e79@example.test"
}
```

#### Login — HTTP 200

```powershell
curl.exe -i -X POST "http://localhost:8001/auth/login" -H "Content-Type: application/json" --data-raw '{"email":"evidence-d1fe7e79@example.test","password":"[REDACTED]"}'
```

```json
{
  "token": "[REDACTED]"
}
```

#### List tasks — HTTP 200

```powershell
curl.exe -i -X GET "http://localhost:8001/api/tasks" -H "Authorization: Bearer <TOKEN>"
```

```json
{
  "items": [
    {
      "id": 21,
      "userId": 3,
      "title": "Welcome — your first task",
      "status": "todo",
      "priority": "medium",
      "createdAt": 1795988719,
      "deletedAt": null
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 1
}
```

#### Create task — HTTP 201

```powershell
curl.exe -i -X POST "http://localhost:8001/api/tasks" -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" --data-raw '{"title":"Live HTTP evidence task","status":"todo","priority":"medium"}'
```

```json
{
  "id": 22,
  "userId": 3,
  "title": "Live HTTP evidence task",
  "status": "todo",
  "priority": "medium",
  "createdAt": 1795988719,
  "deletedAt": null
}
```

#### Get task — HTTP 200

```powershell
curl.exe -i -X GET "http://localhost:8001/api/tasks/22" -H "Authorization: Bearer <TOKEN>"
```

```json
{
  "id": 22,
  "userId": 3,
  "title": "Live HTTP evidence task",
  "status": "todo",
  "priority": "medium",
  "createdAt": 1795988719,
  "deletedAt": null
}
```

#### Update task — HTTP 200

```powershell
curl.exe -i -X PUT "http://localhost:8001/api/tasks/22" -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" --data-raw '{"title":"Verified evidence task","status":"done","priority":"high"}'
```

```json
{
  "id": 22,
  "userId": 3,
  "title": "Verified evidence task",
  "status": "done",
  "priority": "high",
  "createdAt": 1795988719,
  "deletedAt": null
}
```

#### Filtered and paginated list — HTTP 200

```powershell
curl.exe -i -X GET "http://localhost:8001/api/tasks?page=1&limit=2&status=done" -H "Authorization: Bearer <TOKEN>"
```

```json
{
  "items": [
    {
      "id": 22,
      "userId": 3,
      "title": "Verified evidence task",
      "status": "done",
      "priority": "high",
      "createdAt": 1795988719,
      "deletedAt": null
    }
  ],
  "page": 1,
  "limit": 2,
  "total": 1
}
```

#### Delete task — HTTP 200

```powershell
curl.exe -i -X DELETE "http://localhost:8001/api/tasks/22" -H "Authorization: Bearer <TOKEN>"
```

```json
{
  "ok": true
}
```

#### Deleted task returns 404 — HTTP 404

```powershell
curl.exe -i -X GET "http://localhost:8001/api/tasks/22" -H "Authorization: Bearer <TOKEN>"
```

```json
{
  "error": "not found",
  "requestId": "0e9b8408-20b0-47ab-baa4-5c50a6b47ee1"
}
```

#### Restore task (Bonus 2) — HTTP 200

```powershell
curl.exe -i -X POST "http://localhost:8001/api/tasks/22/restore" -H "Authorization: Bearer <TOKEN>"
```

```json
{
  "id": 22,
  "userId": 3,
  "title": "Verified evidence task",
  "status": "done",
  "priority": "high",
  "createdAt": 1795988719,
  "deletedAt": null
}
```

#### Task summary (Bonus 3) — HTTP 200

```powershell
curl.exe -i -X GET "http://localhost:8001/api/me/summary" -H "Authorization: Bearer <TOKEN>"
```

```json
{
  "todo": 1,
  "in-progress": 0,
  "done": 1
}
```

#### Normal user cannot access admin (Bonus 9) — HTTP 403

```powershell
curl.exe -i -X GET "http://localhost:8001/api/admin/users" -H "Authorization: Bearer <TOKEN>"
```

```json
{
  "error": "forbidden",
  "requestId": "435fa44c-820d-4d58-8a13-7895f3661f2a"
}
```

#### Liveness (Bonus 11) — HTTP 200

```powershell
curl.exe -i -X GET "http://localhost:8001/healthz"
```

```json
{
  "ok": true
}
```

#### Readiness (Bonus 11) — HTTP 200

```powershell
curl.exe -i -X GET "http://localhost:8001/readyz"
```

```json
{
  "ready": true
}
```

#### Unauthorized request returns 401 — HTTP 401

```powershell
curl.exe -i -X GET "http://localhost:8001/api/tasks"
```

```json
{
  "error": "unauthorized",
  "requestId": "96dd5760-d6e9-4cc6-bdc6-fc006fa95563"
}
```

<!-- LIVE_HTTP_EVIDENCE_END -->

## Automated tests and verified CI

**Local evidence (30 November 2026, Windows / Deno 2.9.7):**

```text
deno fmt --check  -> passed (44 files)
deno lint         -> passed (28 files)
deno task check   -> passed
deno task test    -> ok | 44 passed | 0 failed
```

The 44 tests cover authentication, JWT, owner isolation, CRUD, pagination, validation,
soft delete and restore, DB migrations, role permissions, SQL summary, health checks, rate
limiting, transaction rollback, and the two new seed tests.

**GitHub Actions CI (verified):** Commit `93c55b5` ran the repository's format, lint,
TypeScript and test workflow successfully:
https://github.com/TUGW59/sen0415-tasks-api/actions/runs/46315439576

An earlier CI run failed because a Markdown file was not formatted; the failure was
corrected and is retained in the development log:
https://github.com/TUGW59/sen0415-tasks-api/actions/runs/45008519948

## Bonus 1: Migrations with Drizzle Kit

Versioned SQL is generated from `src/schema.ts`, not handwritten. `0000` creates the
original tables; `0001` adds nullable `tasks.deleted_at`; `0002` adds default
`users.role='user'`. `src/db.ts` uses the Drizzle ORM migrator at startup. The tests prove
that migrating from `0000` to `0001` preserves existing tasks, rerunning is safe, and
`0002` preserves users while adding a default role.

## Bonus 2: Soft delete, restore and a transaction

`DELETE /api/tasks/:id` sets `deleted_at`. Deleted tasks disappear from ordinary queries;
`POST /api/tasks/:id/restore` restores only the owner's deleted task. A registration
transaction inserts both user and welcome task. The rollback test intentionally fails the
second statement and verifies that the user was not saved.

## Bonus 3: Joins and the N+1 problem

`GET /api/me/summary` returns `todo`, `in-progress` and `done` counts for the current
user, excluding deleted tasks. On 22 November, `deno task summary:compare` produced:

```text
NAIVE_QUERY_COUNT=4 {"todo":1,"in-progress":1,"done":1}
OPTIMIZED_QUERY_COUNT=1 {"todo":1,"in-progress":1,"done":1}
```

The naive script logs one task-list SELECT plus three separate COUNT queries. The
optimized version logs one query:

```sql
SELECT "status", count(*) FROM "tasks"
WHERE ("tasks"."user_id" = ? AND "tasks"."deleted_at" IS NULL)
GROUP BY "tasks"."status";
```

This is a fixed four-query example, not a classic N+1 loop: the number of queries does not
grow with the number of tasks. The optimized version returns the same counts with one
grouped SQL query. `tests/summary_test.ts` checks both results and ownership.

## Bonus 7: JWT instead of sessions

Bearer tokens are HS256-signed with `jose`, include subject, expiry and role claim, and
expire after one hour. Verification restricts the algorithm and rejects
expired/altered/wrong-secret tokens. The session table remains only for migration
compatibility; login does not create session rows.

**JWT vs. database sessions:** A database session can be revoked by deleting its row, but
checking each request requires a database lookup. Our JWT expires after one hour; its
signature and expiry can be checked without querying the session table. The trade-off is
revocation: a stolen token remains valid until expiry unless we add a denylist or rotate
the signing secret. After a role change, users must also log in again to get a token with
the updated role.

## Bonus 9: Roles (RBAC)

New accounts are `user`, never `admin` by request. A local administrator promotes an
existing account with `deno task admin:promote registered@example.test`. Re-login is
required after promotion to receive a new signed role claim. `GET /api/admin/users` gives
401 without a token, 403 to an ordinary user and 200 to an admin; password hashes are
excluded from the response.

**401 vs. 403:** A missing or invalid JWT returns `401 Unauthorized`. A valid JWT without
the `admin` role returns `403 Forbidden`. An administrator can access the same
`/api/admin/users` route and receives `200 OK`. The RBAC tests cover all three cases.

## Bonus 10: Logging and request ids

Responses carry `x-request-id`; errors also include the same `requestId`. The server emits
JSON logs containing request ID, method, path, status and duration, but never passwords,
JWTs or authorization headers. Dedicated tests cover this.

**Actual log lines from the 30 November test run:** One registration succeeded (`201`),
while a duplicate e-mail was rejected (`409`).

```json
{"requestId":"0cea33a6-3435-431e-8f7d-66dc416533f1","method":"POST","path":"/auth/register","status":201,"ms":110}
{"requestId":"6ceeb17e-5ae8-4ecf-8808-53b8158ab22f","method":"POST","path":"/auth/register","status":409,"ms":4}
```

The middleware logs the request id, method, path, status and elapsed time. It does not log
request bodies or authorization headers. A test in `tests/auth_test.ts` also checks that
passwords and JWTs are absent from the captured logs.

## Bonus 11: Health, readiness and configuration

`/healthz` is a liveness check; `/readyz` checks database connectivity. `src/config.ts`
validates ports, database URL and production JWT secrets. The configuration has separate
development, test and production examples without committed secrets.

## Bonus 15: Rate limit on login

After five failed login attempts for one normalized e-mail within a one-minute window, the
next attempt receives HTTP 429 and `Retry-After`, even if its password is correct. The
test verifies both blocking and recovery. This in-memory limiter applies per running API
instance, not across replicas.

## Bonus 18: Continuous integration

GitHub Actions executes format, lint, TypeScript check and tests on each push and pull
request; the successful and failed runs are linked in the CI section above. The failure
was diagnosed and fixed rather than hidden or skipped.

## Bonus 5: Seed data

Verified on 30 November 2026 against a local development SQLite database:

```text
deno task seed
Seed completed: 2 users, 20 tasks created.

deno task seed
Seed completed: 0 users, 0 tasks created.
```

`tests/seed_test.ts` passed both tests: insert exactly once, and reject production or
remote database URLs. Demo accounts are `demo1@example.test` and `demo2@example.test`. The
password is stored only in the untracked local `.env` file; it is not included here.

## Bonus 20: Git repository

Repository: https://github.com/TUGW59/sen0415-tasks-api

Six commits exist through `93c55b5`, including project initialization, Drizzle migrations,
authentication and Tasks API, CI/documentation correction, and seed plus HTTP evidence.
The latest CI run completed successfully:
https://github.com/TUGW59/sen0415-tasks-api/actions/runs/46315439576

`.gitignore` excludes `.env`, SQLite files and generated dependencies.

## Other bonuses not claimed

Bonuses 4, 6, 8, 12â€“14, 16, 17 and 19 have not been implemented or verified. Do not
claim them as completed. Bonus 1, 2, 3, 5, 7, 9, 10, 11, 15, 18 and 20 are documented
above with implementation and verification evidence.

## My own log

1. **21 Nov — Lint rule failure:** Deno reported `error[jsx-button-has-type]` for six
   starter React buttons. Added `type="button"` to action buttons and `type="submit"` to
   Add; lint passed.
2. **21 Nov — Git push HTTP 400:** The origin URL accidentally retained Markdown syntax
   and `<KULLANICI_ADIN>`. Fixed the origin URL to
   `https://github.com/TUGW59/sen0415-tasks-api.git`; push succeeded.
3. **21 Nov — Windows port conflict:** `AddrInUse (os error 10048)` occurred because an
   earlier Deno server held port 8000. Inspected the process and used `PORT=8001`; the new
   API served `/health` successfully.
4. **21 Nov — Invalid Deno CLI flag:** `deno run ... -e` reported
   `unexpected argument '-e' found`. Used `deno eval` instead to verify the local `PORT`
   and `DATABASE_URL` settings.
5. **22 Nov — GitHub CI formatting failure:** CI run 45008519948 failed because
   `docs/ASSIGNMENT5_MASTER_PLAN.md` was not formatted; subsequent lint, check and test
   steps were skipped. Ran `deno fmt`, verified all four checks and pushed documentation
   commit `8d090a4`. CI 45016634265 completed successfully.

## Submission checklist

- [x] Attribution added to README and 32 source files.
- [x] 16 real HTTP response bodies recorded in README; passwords and JWTs redacted.
- [x] Seed runs twice without duplicate demo records and has two passing tests.
- [x] At least six commits pushed to GitHub; CI for `93c55b5` successful.
- [x] `deno fmt --check`, `deno lint`, `deno task check` and `deno task test` passed.
- [x] Submission ZIP built by `scripts/package_submission.ps1`.
- [ ] Inspect the ZIP for secrets, local databases and correct project structure.
- [ ] Upload the final ZIP to CATS before the deadline and confirm its submitted status.
- [ ] Be ready to explain the API and only the bonuses implemented above.

## R8: Manually executed curl verification (30 November 2026)

These are **real `curl.exe` requests and server responses observed in PowerShell**, not
generated example responses. Requests were sent to `http://localhost:8001` on 30
November 2026. The JWT stayed in `$token` and the password stayed in a temporary
`$bodyFile`; neither secret is published here. The task ID obtained from the create
response was stored as `$taskId = 24`.

The register/login data file was produced by `ConvertTo-Json` and stored outside the
repository. The create body contained
`{"title":"R8 curl test task","status":"todo","priority":"medium"}` and the update body
contained `{"title":"Updated R8 task","status":"done","priority":"high"}`. The server
responses below are quoted from the actual terminal output.

### Health endpoint

```powershell
curl.exe -i http://localhost:8001/health
```

```http
HTTP/1.1 200 OK
x-request-id: 5a11233f-57eb-4ad3-b3a4-fbf3a7864716
content-type: application/json

{"ok":true}
```

### Liveness endpoint

```powershell
curl.exe -i http://localhost:8001/healthz
```

```http
HTTP/1.1 200 OK
x-request-id: 8adff1d8-ff4b-4a1d-92f2-1e27d36ed9e0
content-type: application/json

{"ok":true}
```

### Readiness endpoint

```powershell
curl.exe -i http://localhost:8001/readyz
```

```http
HTTP/1.1 200 OK
x-request-id: 08abb8a6-9534-4120-a580-bb1d4ac61e66
content-type: application/json

{"ready":true}
```

### Tasks without token

```powershell
curl.exe -i http://localhost:8001/api/tasks
```

```http
HTTP/1.1 401 Unauthorized
x-request-id: bcf6bcb9-7782-422c-88a3-566b75bb55c6
content-type: application/json

{"error":"unauthorized","requestId":"bcf6bcb9-7782-422c-88a3-566b75bb55c6"}
```

### Registration

```powershell
curl.exe -i -X POST "http://localhost:8001/auth/register" `
    -H "Content-Type: application/json" `
    --data-binary "@$bodyFile"
```

```http
HTTP/1.1 201 Created
x-request-id: 775850ac-cb32-466e-86a2-dd26e6fa75df
content-type: application/json

{"id":4,"email":"r8-64a975e9@example.test"}
```

The temporary `$bodyFile` contained a randomly generated password. Its contents are
intentionally not included.

### Login (JWT captured without printing)

```powershell
$loginResult = curl.exe -sS -X POST "http://localhost:8001/auth/login" `
    -H "Content-Type: application/json" `
    --data-binary "@$bodyFile" | ConvertFrom-Json
$token = $loginResult.token
if (-not $token) { throw "Login failed" }
```

The command returned a JWT and subsequent authenticated requests succeeded. The original
login command did **not** print an HTTP status line or token; do not claim a separately
observed `200` here. `$token` stayed in the PowerShell session.

### List own tasks

```powershell
curl.exe -i "http://localhost:8001/api/tasks" `
    -H "Authorization: Bearer $token"
```

```http
HTTP/1.1 200 OK
x-request-id: 5881790b-4172-448e-8840-ddaf37bd1197
content-type: application/json

{"items":[{"id":23,"userId":4,"title":"Welcome — your first task","status":"todo","priority":"medium","createdAt":1796052628,"deletedAt":null}],"page":1,"limit":20,"total":1}
```

### Create a task

```powershell
curl.exe -sS -D $headersFile -o $responseFile `
    -X POST "http://localhost:8001/api/tasks" `
    -H "Authorization: Bearer $token" `
    -H "Content-Type: application/json" `
    --data-binary "@$taskFile"
Get-Content $headersFile
Get-Content $responseFile
```

```http
HTTP/1.1 201 Created
x-request-id: 924f5417-0f99-46dd-aa5a-d168bcdf4fcf
content-type: application/json

{"id":24,"userId":4,"title":"R8 curl test task","status":"todo","priority":"medium","createdAt":1796052833,"deletedAt":null}
```

### Get task

```powershell
curl.exe -i "http://localhost:8001/api/tasks/$taskId" `
    -H "Authorization: Bearer $token"
```

```http
HTTP/1.1 200 OK
x-request-id: 4b930a15-8c12-4660-a6a6-3b83c03004d8
content-type: application/json

{"id":24,"userId":4,"title":"R8 curl test task","status":"todo","priority":"medium","createdAt":1796052833,"deletedAt":null}
```

### Update task

```powershell
curl.exe -i -X PUT "http://localhost:8001/api/tasks/$taskId" `
    -H "Authorization: Bearer $token" `
    -H "Content-Type: application/json" `
    --data-binary "@$taskFile"
```

```http
HTTP/1.1 200 OK
x-request-id: 913d7dad-5521-4e22-9e84-9911041ea1ff
content-type: application/json

{"id":24,"userId":4,"title":"Updated R8 task","status":"done","priority":"high","createdAt":1796052833,"deletedAt":null}
```

### Status filter and pagination

```powershell
curl.exe -i "http://localhost:8001/api/tasks?page=1&limit=2&status=done" `
    -H "Authorization: Bearer $token"
```

```http
HTTP/1.1 200 OK
x-request-id: 946af4d9-487b-41e9-bca0-af89506c748b
content-type: application/json

{"items":[{"id":24,"userId":4,"title":"Updated R8 task","status":"done","priority":"high","createdAt":1796052833,"deletedAt":null}],"page":1,"limit":2,"total":1}
```

### Delete own task

```powershell
curl.exe -i -X DELETE "http://localhost:8001/api/tasks/$taskId" `
    -H "Authorization: Bearer $token"
```

```http
HTTP/1.1 200 OK
x-request-id: eb3df420-b72a-4978-8514-19069e97efd9
content-type: application/json

{"ok":true}
```

### Deleted task is hidden

```powershell
curl.exe -i "http://localhost:8001/api/tasks/$taskId" `
    -H "Authorization: Bearer $token"
```

```http
HTTP/1.1 404 Not Found
x-request-id: a5ff86ea-d3a2-4392-b8d4-a00005dd959d
content-type: application/json

{"error":"not found","requestId":"a5ff86ea-d3a2-4392-b8d4-a00005dd959d"}
```

### Restore the deleted task

```powershell
curl.exe -i -X POST "http://localhost:8001/api/tasks/$taskId/restore" `
    -H "Authorization: Bearer $token"
```

```http
HTTP/1.1 200 OK
x-request-id: 5fdc778e-f353-45cc-a9ff-3814e2273664
content-type: application/json

{"id":24,"userId":4,"title":"Updated R8 task","status":"done","priority":"high","createdAt":1796052833,"deletedAt":null}
```

### Read restored task

```powershell
curl.exe -i "http://localhost:8001/api/tasks/$taskId" `
    -H "Authorization: Bearer $token"
```

```http
HTTP/1.1 200 OK
x-request-id: 10a48dc4-76ca-4022-82f3-7cceb176617c
content-type: application/json

{"id":24,"userId":4,"title":"Updated R8 task","status":"done","priority":"high","createdAt":1796052833,"deletedAt":null}
```

### Summary for signed-in user

```powershell
curl.exe -i "http://localhost:8001/api/me/summary" `
    -H "Authorization: Bearer $token"
```

```http
HTTP/1.1 200 OK
x-request-id: 925e7fe4-f67b-4fb6-939b-aba761ef62aa
content-type: application/json

{"todo":1,"in-progress":0,"done":1}
```

### Role-based access denied

```powershell
curl.exe -i "http://localhost:8001/api/admin/users" `
    -H "Authorization: Bearer $token"
```

```http
HTTP/1.1 403 Forbidden
x-request-id: 64a0a089-f330-44fd-94bf-8ffb910b1d98
content-type: application/json

{"error":"forbidden","requestId":"64a0a089-f330-44fd-94bf-8ffb910b1d98"}
```

**Observed outcome:** Registration, authentication, owner-scoped task CRUD,
pagination/filtering, soft delete/restore, summary and RBAC worked during these live
requests. The standalone login response status was not captured; token issuance and
subsequent authenticated requests were verified.

## Bonus 3: SQL statements captured on 30 November 2026

The following output was captured using `deno task summary:compare` with a disposable
SQLite database and Drizzle query logging enabled. Both versions produced the same
summary:

```text
--- Naive: expect one SELECT and three COUNTs ---
Query: select "id" from "tasks" where ("tasks"."user_id" = ? and "tasks"."deleted_at" is null) -- params: [1]
Query: select count(*) from "tasks" where (("tasks"."user_id" = ? and "tasks"."deleted_at" is null) and "tasks"."status" = ?) -- params: [1, "todo"]
Query: select count(*) from "tasks" where (("tasks"."user_id" = ? and "tasks"."deleted_at" is null) and "tasks"."status" = ?) -- params: [1, "in-progress"]
Query: select count(*) from "tasks" where (("tasks"."user_id" = ? and "tasks"."deleted_at" is null) and "tasks"."status" = ?) -- params: [1, "done"]
NAIVE_QUERY_COUNT=4 {"todo":1,"in-progress":1,"done":1}
--- Optimized: expect one SELECT ... GROUP BY ---
Query: select "status", count(*) from "tasks" where ("tasks"."user_id" = ? and "tasks"."deleted_at" is null) group by "tasks"."status" -- params: [1]
OPTIMIZED_QUERY_COUNT=1 {"todo":1,"in-progress":1,"done":1}
```

The naive implementation makes four **fixed** queries for the three supported statuses. It
is not a classic N+1 query loop. Its initial task-list query also transfers more rows as a
user's dataset grows. The optimized implementation aggregates in SQLite with `GROUP BY`,
returning the same counts with one database query. No large-dataset timing benchmark is
claimed here.
