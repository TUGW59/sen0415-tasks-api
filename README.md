# SEN0415 Advanced Web Programming — Assignment 5: Tasks API

**Student:** TUGCE TOPUZ — 2200004231

**Repository:** https://github.com/TUGW59/sen0415-tasks-api

> As of 29 November 2026, the most recent **verified** state is 42/42 Deno tests and a
> successful GitHub CI run on commit `8d090a4` (22 November). The new Bonus 5 seed code
> and live HTTP evidence tool in this update still need local verification. This README
> deliberately distinguishes verified features from pending ones.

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

On 22 November 2026, Windows Deno 2.9.7 reported:

```text
deno fmt --check  -> passed
deno lint         -> passed
deno task check   -> passed
deno task test    -> ok | 42 passed | 0 failed (6s)
```

Test suites exercise registration/login, bcrypt, JWT forgery/expiry, ownership, CRUD,
validation, pagination, soft delete/restore, transaction rollback, migrations, roles, SQL
summary, health checks and rate limits. The new `tests/seed_test.ts` is **not** included
in the verified 42; run the full test suite again after this update.

**CI evidence:**

- [Successful CI after the third code commit and documentation fix](https://github.com/TUGW59/sen0415-tasks-api/actions/runs/45016634265)
- [Failed CI: `docs/ASSIGNMENT5_MASTER_PLAN.md` was not formatted](https://github.com/TUGW59/sen0415-tasks-api/actions/runs/45008519948)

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

In this specific teaching example, the naive four queries grow with the number of status
groups, not the number of task rows. The one-query version uses fewer DB round trips;
`tests/summary_test.ts` checks identical counts and ownership.

## Bonus 7: JWT instead of sessions

Bearer tokens are HS256-signed with `jose`, include subject, expiry and role claim, and
expire after one hour. Verification restricts the algorithm and rejects
expired/altered/wrong-secret tokens. The session table remains only for migration
compatibility; login does not create session rows.

## Bonus 9: Roles (RBAC)

New accounts are `user`, never `admin` by request. A local administrator promotes an
existing account with `deno task admin:promote registered@example.test`. Re-login is
required after promotion to receive a new signed role claim. `GET /api/admin/users` gives
401 without a token, 403 to an ordinary user and 200 to an admin; password hashes are
excluded from the response.

## Bonus 10: Logging and request ids

Responses carry `x-request-id`; errors also include the same `requestId`. The server emits
JSON logs containing request ID, method, path, status and duration, but never passwords,
JWTs or authorization headers. Dedicated tests cover this.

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

## Other bonus work: do not claim before verifying

**Bonus 5 — Seed data:** New `scripts/seed.ts` and `tests/seed_test.ts` are ready, but not
yet executed on Windows. It inserts demo accounts and twenty tasks on a fresh local SQLite
database, skips duplicates on rerun and rejects production or remote databases. To test it
on a **separate development database**, set in your untracked `.env`:

```dotenv
APP_ENV=development
DATABASE_URL=file:./tasks_migrated.db
DEMO_SEED_PASSWORD=<CHOOSE_A_LOCAL_DEMO_PASSWORD_8_PLUS_CHARS>
```

Then run `deno task seed` **twice**. The first run should create two users and twenty
tasks if these demo accounts do not already exist; the second should create zero. The two
demo e-mails are `demo1@example.test` and `demo2@example.test`. Log in with the password
stored only in your local `.env`. Add a heading exactly `Bonus 5: Seed data` here after
verifying actual output and the new test.

**Bonus 20 — Git repository:** The GitHub repo is linked at the top; `.gitignore` omits
local secrets and SQLite files. Four commits were verified on 29 November. At least five
meaningful commits are required for this bonus; the next tested feature commit can supply
the fifth. Add the exact heading `Bonus 20: Git repository` after that push and green CI
are verified.

Bonuses 4, 6, 8, 12–14, 16, 17, 19 are **not claimed** by this README.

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

- [ ] Replace `TUGCE TOPUZ`, `2200004231` **and every source-file header** with your
      actual full name/student number. `scripts/fill_student_headers.ps1` helps apply this
      consistently.
- [ ] Run and include **real** R8 HTTP results from `deno task evidence`.
- [ ] Run `deno task seed` twice and verify `tests/seed_test.ts` before claiming B5.
- [ ] Reach at least five meaningful commits, with the latest GitHub Actions run green.
- [ ] Run `deno fmt`, `deno fmt --check`, `deno lint`, `deno task check`,
      `deno task test`.
- [ ] Submit one ZIP containing the `assignment5` folder to CATS before the deadline.
      Exclude `.env`, `.db`, `uploads/`, `node_modules/`, `.git/`, caches and local
      artifacts.
- [ ] Be able to explain every implementation and bonus you claim.
