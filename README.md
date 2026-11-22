# SEN0415 Assignment 5 — Tasks API

**Student:** STUDENT NAME — STUDENT NUMBER (fill in before submission)

> **v1.7 development bundle.** Bonus 1 migrations and Bonus 18 CI #1/#2 have verified
> technical evidence. v1.5/v1.6 authentication and Tasks API code, plus v1.7 Bonus 3
> summary and Bonus 9 RBAC, are **not yet verified by Deno**. The last verified suite had
> 4 tests; this bundle defines **42 tests**, to be checked on Windows and CI. No
> deployment URL has been verified. The GitHub `main` branch still contained only the
> first two commits when this bundle was prepared.

## Project scope

Deno 2 + TypeScript + Hono + Drizzle ORM + SQLite + Zod. This starts from the instructor's
`starter.zip`. Its `ui/` is the provided optional testing interface; this is primarily a
backend/API assignment.

## Run locally (Windows PowerShell)

```powershell
Copy-Item .env.example .env
# Requires Deno 2 on PATH. No Node.js or npm install step is needed.
deno --version
deno task test
deno task check
deno fmt --check
deno lint
deno task dev
```

Open http://localhost:8001/health after the server starts (when `.env` has PORT=8001). The
`dev` task reads `.env` explicitly; `start` reads real environment variables (for
deployment).

Optional given UI, from a second terminal:

```powershell
deno task ui:install
deno task ui:dev
```

## Design decisions (R8)

- **Data:** `users` and `sessions` are supplied. `tasks` has a user foreign key, title,
  status, priority and a SQLite-generated creation timestamp.
- **Ownership:** Every task lookup and mutation includes the authenticated user in its SQL
  WHERE clause. Another user's ID returns 404, without disclosing existence.
- **Validation and responses:** Strict Zod schemas reject malformed task bodies, invalid
  page/limit/status, unknown query keys, and attempted owner overrides. Every failure has
  JSON `error`.
- **Migration strategy:** Drizzle Kit generated `0000` and `0001` from `schema.ts`;
  `src/db.ts` now uses the Drizzle libSQL migrator instead of handwritten SQL.

## Bonus 1: Migrations with Drizzle Kit

Two actual Drizzle Kit-generated migrations are committed:

1. `drizzle/0000_common_crusher_hogan.sql` creates `users`, `sessions`, `tasks` and the
   unique email index.
2. `drizzle/0001_dizzy_masked_marvel.sql` contains
   `ALTER TABLE tasks ADD deleted_at integer;`. The nullable column now supports Bonus 2's
   soft-delete/restore code; its tests still require Windows verification.

`src/db.ts` runs `migrate()` from `drizzle-orm/libsql/migrator`; the handwritten
`CREATE TABLE IF NOT EXISTS` bootstrap has been removed. `drizzle/meta/_journal.json`
contains both versioned entries. This is the two-step migration history required by
Bonus 1.

**Evidence (Windows, 21 November 2026, Deno 2.9.7):**

```text
deno task db:generate
[✓] Your SQL migration file ➜ drizzle\0001_dizzy_masked_marvel.sql

deno task test
B1: migration 0001 preserves task data and rerunning is safe ... ok
ok | 4 passed | 0 failed (1s)
```

The B1 test creates a temporary SQLite DB, migrates to `0000`, inserts a real user/task,
migrates to `0001`, proves that the task survived, and repeats the migration to check
idempotence. On GitHub, commit `26b1036` ran CI #2 successfully:
https://github.com/TUGW59/sen0415-tasks-api/actions/runs/44924744044

**Important for local startup:** Keep the pre-existing `tasks.db` because it was created
by unversioned SQL. Use a separate local `.env` setting:

```dotenv
DATABASE_URL=file:./tasks_migrated.db
```

Do **not** apply the first migration onto the already populated, unversioned `tasks.db`.
On 21 November 2026 the new server was confirmed running on port **8001** after the old
port-8000 process conflict was diagnosed. The browser returned `{"ok":true}` from
`http://localhost:8001/health`.

## Authentication and security — v1.5 development patch (verification pending)

The instructor's base behavior is registration, login and a Bearer token. **Bonus 7
explicitly replaces DB-backed sessions with JWT**, so the new login response remains
`{ "token": "..." }`, but `requireAuth` verifies an HS256 signature instead of querying
the `sessions` table. The existing 0000 migration table is retained for historical
migration compatibility; the unused session table can be retired in a future generated
migration. JWTs last one hour. **A valid JWT cannot be individually revoked before
expiry**, unlike deleting a server-side session. Do not treat a frontend logout as
server-side revocation. This trade-off is part of the Bonus 7 explanation.

Registration normalizes email, uses bcrypt hashing and returns only `{id,email}`. It
atomically inserts the user and a welcome task in one SQLite transaction (Bonus 2,
transaction part only). Two bad login cases share the same 401 error text. Five bad logins
per email in a rolling one-minute window cause the next attempt to return 429 with
`Retry-After`; this in-memory limiter is not shared across server instances and can be
bypassed by trying many different emails (Bonus 15 limitation).

**Single error format:** `{ "error": "...", "requestId": "..." }` plus `issues` with
path/message entries on Zod validation failures. Logger outputs one JSON line containing
requestId, method, path, status and duration; it does not log bodies, passwords,
Authorization headers or JWTs. Unknown routes and internal exceptions also use the shared
error body. R5 task-body and query validation are now included in v1.6, awaiting Deno
verification.

**Config:** `src/config.ts` parses `PORT`, `DATABASE_URL`, `JWT_SECRET`, `APP_ENV` once
with Zod. Production rejects `dev-secret`, `change-me` and secrets shorter than 32
characters. Only `.env.*.example` templates are tracked; local `.env` files are ignored.
Copy templates to `.env.test` or `.env.production` as needed and replace the placeholder
production secret with a freshly generated secret kept outside Git.

Bonus implementation status before running Windows checks:

- **Bonus 7: JWT instead of sessions** — code and tests drafted; live tests pending.
- **Bonus 10: Logging and request ids** — code and a no-secret log test drafted; actual
  log sample pending.
- **Bonus 11: Health, readiness and configuration** — code and validation tests drafted;
  live tests pending.
- **Bonus 15: Rate limit on login** — code and five-failure/sixth-429 test drafted; live
  tests pending.
- **Bonus 2: Soft delete, restore and a transaction** — registration transaction, DELETE
  soft deletion and restore route implemented; new tests pending.

No fake `curl` output is included: capture actual register/login/healthz/readyz responses
from port 8001 after the new code passes tests.

**Development commands, from project root:**

```powershell
deno fmt
deno fmt --check
deno lint
deno task check
deno task test
deno run --env-file=.env -A src/main.ts
```

`deno task test` previously had **4 verified passing tests**. This combined patch has **15
authentication/security tests, 3 config tests and 12 Tasks API/soft-delete tests**: **34
total defined test cases**. This is an expected count, _not_ a reported passing count. Run
all tests on Windows and verify CI before claiming new features. `deno.lock` may update
when Deno first resolves the newly imported `jose` package; include that lockfile change
in the same Git commit.

## Tasks API behavior — v1.6 development patch (verification pending)

Tasks routes live in `src/task_routes.ts`, registered after JWT `requireAuth` in
`src/app.ts`. All single-task reads and mutations include `task.id`, `userId`, and
`deletedAt IS NULL` in the SQL predicate. Owners cannot operate on another user's task,
and a deleted task is indistinguishable from an absent task. Soft delete keeps the SQL row
and its timestamp. The restore endpoint only returns a deleted row owned by the caller;
active rows and other users' rows both return `404`.

`POST` and `PUT` require a trimmed `title` (1–100 characters); status defaults to `todo`
and priority to `medium`. Task input is a strict object: a client cannot inject `userId`,
`deletedAt`, or arbitrary database fields. `PUT` replaces those three input fields
(omitted status/priority reset to defaults); it is not PATCH. IDs must be positive safe
decimal integers. GET list defaults to page 1 and limit 20, rejects limit over 100 and
unknown/repeated query parameters, and sorts by increasing `id` for deterministic
pagination. `total` counts all matching visible tasks regardless of page size.

**Important test detail:** Registration creates one welcome task (Bonus 2). A newly
registered user does not begin with an empty task list. Pagination tests explicitly
include that task.

## Bonus 2: Soft delete, restore and a transaction

- `DELETE /api/tasks/:id` stores a Unix-second `deleted_at` timestamp instead of removing
  the row; it still returns `{ "ok": true }`.
- Normal GET/list/PUT exclude soft-deleted rows.
- `POST /api/tasks/:id/restore` clears `deleted_at` for that owner and returns the task; a
  not-deleted or foreign task returns 404.
- Registration inserts the user and welcome task inside one transaction; the rollback test
  deliberately fails the second SQL statement and verifies that no user remains.
- **Implementation prepared; the new Deno tests and CI are pending. Do not claim the full
  bonus based on code alone.**

## Bonus 3: Joins and the N+1 problem — v1.7, verification pending

`GET /api/me/summary` requires a valid JWT and returns an object with the counts for
`todo`, `in-progress` and `done`. Rows are filtered by `user_id` and `deleted_at IS NULL`;
other users' tasks never contribute to the result. `src/summary.ts` has:

- `taskSummaryNaive`: one initial task-list SELECT plus **one COUNT query per status** (4
  SQL statements total for the three fixed statuses).
- `taskSummaryOptimized`: a **single SELECT with GROUP BY status** and SQL COUNT.
- `scripts/compare_summary.ts`: creates a throwaway database, seeds test rows and then
  turns on Drizzle's `logger: true` only for the compared SELECTs. It prints the SQL and
  query totals (never tokens or real password hashes).

**Do not report measured SQL or timings before running this:**

```powershell
deno task summary:compare
```

Expected query count: 4 for the teaching version versus 1 for the optimized version.
Capture and paste the actual SQL logs here after executing. Technically, the number of
naive queries grows with the number of status groups **not the number of task rows** in
this exact example; we will not falsely label 4 fixed queries as N+1 in terms of task
count. The grouped query always uses one round trip.

**Evidence:** `tests/summary_test.ts` includes ownership, deleted-task exclusion, 401
handling and equivalence of both implementations. **Not yet run on Windows or CI.**

## Bonus 9: Roles (RBAC) — v1.7, verification pending

A `users.role` column defaults to `user`; the only valid values are `user` and `admin`. An
admin is **not** created by public registration: the strict registration schema rejects
role injection. A separate local CLI command promotes an existing account:

```powershell
# Register this email via POST /auth/register first.
deno task admin:promote registered@example.test
# Log out and log in again to obtain an admin JWT.
```

At login, the server reads the role from SQLite and signs it as an HS256 JWT claim.
`requireAuth` verifies that claim and `requireRole("admin")` checks it. Because role
claims are signed and valid for one hour, **promotion or demotion requires a new login to
take effect**; already-issued tokens retain their claims until expiry. That is a known JWT
trade-off, not an excuse to add an insecure public role-update endpoint.

`GET /api/admin/users` returns `{ "items": [{ id, email, role, createdAt }, ...] }`:

- No/invalid Bearer token → 401.
- Valid ordinary-user token → 403.
- Valid administrator token → 200; the response never includes password hashes.

The `users.role` schema change requires a real **Drizzle Kit-generated 0002 migration**.
Run `deno task db:generate` after applying this v1.7 bundle. Do not write the SQL or
`drizzle/meta` entries by hand. A migration test proves that existing users are preserved
and receive the default `user` role; `tests/rbac_test.ts` covers the three access outcomes
and forbidden role-injection attempts. **Code prepared, Deno validation pending.**

### v1.7 safe upgrade steps

1. Keep `drizzle/0000` and `drizzle/0001`, `.env`, both local `.db` files and `.git`.
2. Apply the v1.7 combined patch. Back up any manually edited README or source file before
   replacing it; the patch includes the v1.6 auth/tasks functionality.
3. From the project root run `deno task db:generate`. Verify the generated
   `drizzle/0002_*.sql` adds only `users.role` with default `user` and that its
   snapshot/journal were produced. No migration should drop existing tables.
4. Run `deno fmt`, `deno fmt --check`, `deno lint`, `deno task check` and `deno task test`
   (expected **42 passing tests**, not yet verified).
5. Only after green results run `deno task summary:compare` and capture its SQL.
6. Restart the server with `deno run --env-file=.env -A src/main.ts`, then check the new
   routes with real HTTP requests. The existing `tasks_migrated.db` can be upgraded
   automatically by the versioned Drizzle migrator on startup.
7. Commit code, the **generated** migration and metadata, README and `deno.lock` only
   after tests pass; verify GitHub Actions on that commit.

## Routes (R8 — new implementation, testing pending)

| Method | Path                     | Intended success response                  |
| ------ | ------------------------ | ------------------------------------------ |
| GET    | `/health`                | 200 `{ "ok": true }` (previously verified) |
| POST   | `/auth/register`         | 201 `{ id, email }`                        |
| POST   | `/auth/login`            | 200 `{ token }`                            |
| GET    | `/api/tasks`             | 200 `{ items, page, limit, total }`        |
| POST   | `/api/tasks`             | 201 new task                               |
| GET    | `/api/tasks/:id`         | 200 own task                               |
| PUT    | `/api/tasks/:id`         | 200 updated task                           |
| DELETE | `/api/tasks/:id`         | 200 `{ "ok": true }`                       |
| POST   | `/api/tasks/:id/restore` | 200 restored task (Bonus 2)                |
| GET    | `/api/me/summary`        | 200 counts by status (Bonus 3)             |
| GET    | `/api/admin/users`       | 200 for admin, 401/403 otherwise (Bonus 9) |
| GET    | `/healthz`, `/readyz`    | 200 live / ready (Bonus 11)                |

## API with curl (R8 — real output only)

Record every route's exact curl command and _actual response_ after running the server. Do
not paste imagined tokens, status codes or body values here.

## Tests and verification

Verified 21 November 2026, Windows Deno 2.9.7:

- `deno fmt --check`: **passed**, 27 files checked.
- `deno lint`: **passed**, 15 files checked.
- `deno task check`: **passed**.
- `deno task test`: **4 passed, 0 failed** (2 DB, 1 health, 1 migration). `auth_test.ts`
  and `tasks_test.ts` still contain **0 tests**.
- `deno task db:generate`: generated `0001_dizzy_masked_marvel.sql` with a nullable
  `deleted_at` column.
- GitHub Actions CI #1: **success** (`48b286f`). CI #2: **success** (`26b1036`). The
  second workflow checked format, lint, types and tests individually.
- Running a **second** `deno task dev` on localhost:8000 failed with Windows
  `AddrInUse (os error 10048)`; port ownership still requires inspection. The root cause
  was an older `deno.exe` watcher. After switching to port 8001,
  `deno run --env-file=.env -A src/main.ts` started and the new `/health` was confirmed in
  the browser.
- VS Code displayed `Problems 51`; those editor diagnostics have not been audited.

## My own log

Four real incidents have been documented. Add at least one more _real_ discovery or
debugging issue before submission; do not invent any.

1. **2026-11-21 — Deno lint detected invalid starter UI buttons.** Command: `deno lint`.
   Exact error:
   ``error[jsx-button-has-type]: `button` elements must have a `type` attribute`` (six
   occurrences in `ui/src/App.tsx`, original lines 126, 127, 134, 149, 154, 155). Cause:
   project-wide lint checks the optional React UI as well. Chosen fix: add `type="button"`
   to Login/Register/Logout/Advance/Delete and `type="submit"` to Add. **Windows re-test
   passed** on 2026-11-21.

2. **2026-11-21 — Git push rejected (HTTP 400) due to invalid remote URL.** The first
   `git remote add origin` command accidentally kept the example `<KULLANICI_ADIN>` string
   and Markdown URL syntax. `git push -u origin main` failed with HTTP 400. Replacing
   `origin` with `https://github.com/TUGW59/sen0415-tasks-api.git` fixed the issue; push
   completed.

3. **2026-11-21 — New server could not bind port 8000.** Command: `deno task dev`. Exact
   visible error excerpt: `AddrInUse ... (os error 10048)` at `Deno.serve()` in
   `src/main.ts`. Assessment: another listener already owns port 8000; browser `/health`
   responding does not prove which server served the request. Planned next check: inspect
   PID via `Get-NetTCPConnection -LocalPort 8000 -State Listen`, stop only a confirmed
   stale Deno process or switch `.env` to `PORT=8001`. **Resolved:** after identifying the
   Deno process, use `PORT=8001` and the clean `tasks_migrated.db`; the new API responded
   on port 8001.

4. **2026-11-21 — Deno evaluation command used an invalid `-e` flag.** The command
   `deno run --env-file=.env -A -e ...` failed with
   `error: unexpected argument '-e' found`. Correct Deno 2 syntax is
   `deno eval --env-file=.env "console.log(...)"`; running that command showed
   `PORT: 8001 DB: file:./tasks_migrated.db`. This was an instruction/CLI issue, not a
   database bug.

## Bonus 18: Continuous integration

`.github/workflows/ci.yml` runs formatting, linting, type-checking and Deno tests on every
push and pull request. Both actual GitHub Actions runs completed **successfully** on
2026-11-21 (format, lint, type check, tests all passed):

- CI #1, commit `48b286f`:
  https://github.com/TUGW59/sen0415-tasks-api/actions/runs/44916360728
- CI #2, commit `26b1036`:
  https://github.com/TUGW59/sen0415-tasks-api/actions/runs/44924744044

## Bonuses not yet claimed

**v1.7 note:** Bonus 3 and Bonus 9 are implemented in source and have new tests, but are
**not claimed yet** because migration 0002 and the Deno/CI verification are pending.

Bonus 1 has been technically verified above and is claimed. The new Bonus 2/7/10/11/15
features are **not yet claimed** until the new Windows tests and CI pass. Bonus 2 is
implemented in code but unverified by Deno tests. Bonus 20 (Git repository) currently has
**two** meaningful commits; further development commits and final repository
evidence/access are required. The other bonuses are tracked in
`docs/ASSIGNMENT5_MASTER_PLAN.md` and are not yet implemented.

## Submission hygiene

No `.env`, `.env.production`, `.env.test`, live keys/tokens, SQLite files, generated
uploads, or `node_modules` in the ZIP. Before submission fill student name/number and
document real outputs.
