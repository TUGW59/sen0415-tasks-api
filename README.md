# SEN0415 Assignment 5 — Tasks API

**Student:** STUDENT NAME — STUDENT NUMBER (fill in before submission)

> Work in progress. Test results, demo output, deployed URL and bonus claims are **not yet
> verified**.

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

Open http://localhost:8000/health after the server starts. The `dev` task reads `.env`
explicitly; `start` reads real environment variables (for deployment).

Optional given UI, from a second terminal:

```powershell
deno task ui:install
deno task ui:dev
```

## Design decisions (R8)

- **Data:** `users` and `sessions` are supplied. `tasks` has a user foreign key, title,
  status, priority and a SQLite-generated creation timestamp.
- **Ownership:** Every future task query must filter by the authenticated user; another
  user's ID must return 404 instead of disclosing task existence.
- **Validation and responses:** Request body/query Zod schemas and one JSON error shape
  will be implemented in the authentication/API phase.
- **Migration strategy:** Initial schema exists in both `schema.ts` and handwritten SQL
  per R2. Bonus 1 will replace handwritten SQL with generated Drizzle migrations _after
  they are genuinely generated and tested_.

## Database migration work — Bonus 1 (verification pending)

The app and tests now use the Drizzle ORM **libSQL migrator** instead of handwritten
`CREATE TABLE IF NOT EXISTS` statements. Migration `0000_common_crusher_hogan.sql` was
generated on Windows with Drizzle Kit and committed in the first Git commit. For the
required **second actual schema change**, we added nullable `tasks.deleted_at` to
`src/schema.ts`. It is useful for Bonus 2 (soft-delete/restore) and does not modify the
baseline Tasks API contract yet.

**Generate the second migration before running tests or starting the updated server:**

```powershell
deno task db:generate
Get-ChildItem drizzle -Filter "0001_*.sql"
Get-Content (Get-ChildItem drizzle -Filter "0001_*.sql").FullName
```

The new SQL file should include an `ALTER TABLE ... ADD ... deleted_at` operation. Commit
`drizzle/0001_*.sql`, the new `drizzle/meta/0001_snapshot.json`, and the changed
`drizzle/meta/_journal.json`. Do **not** create or name these generated files by hand.

**Safe switch for an existing development computer:** The old `tasks.db` was initialized
by handwritten SQL and has no Drizzle migration history. **Do not** run
`deno task db:migrate` or the updated server against that existing file. Keep it, and
point local `.env` at a _new_ database instead:

```powershell
# In .env (local only, ignored by Git):
# DATABASE_URL=file:./tasks_migrated.db
```

After generating `0001`, run `deno fmt`, `deno fmt --check`, `deno lint`,
`deno task check`, and `deno task test`. The B1 test in `tests/migrations_test.ts` applies
migration 0000 to a temporary DB, inserts a task, then applies migration 0001 and proves
the task survives. It also checks that rerunning migrations is harmless. Start the server
using `deno task dev` only after `.env` points to a new database.

**Status:** Code prepared; generated 0001 and actual Windows/CI tests pending. Bonus 1 is
**not claimed yet**. After tests pass, update this README with the actual output, the
generated migration's filename, and change this heading to the exact
`Bonus 1: Migrations with Drizzle Kit`.

## Routes (R8 — implementation in progress)

| Method | Path             | Status                                                                    |
| ------ | ---------------- | ------------------------------------------------------------------------- |
| GET    | `/health`        | Given in starter; Windows browser returned `{ "ok": true }` on 2026-11-21 |
| POST   | `/auth/register` | TODO                                                                      |
| POST   | `/auth/login`    | TODO                                                                      |
| GET    | `/api/tasks`     | TODO                                                                      |
| POST   | `/api/tasks`     | TODO                                                                      |
| GET    | `/api/tasks/:id` | TODO                                                                      |
| PUT    | `/api/tasks/:id` | TODO                                                                      |
| DELETE | `/api/tasks/:id` | TODO                                                                      |

## API with curl (R8 — real output only)

Record every route's exact curl command and _actual response_ after running the server. Do
not paste imagined tokens, status codes or body values here.

## Tests and verification

Windows terminal evidence (21 November 2026, Deno 2.9.7):

- `deno fmt --check`: **passed** after running `deno fmt` (20 files checked).
- `deno task check`: **passed** (10 source/test files checked).
- `deno task test`: health test and two R2 database tests reported **ok**. Auth and tasks
  test files currently run **0 tests**, so the required ten tests are not complete.
- `deno task dev`: **listening** on localhost:8000; browser `/health` returned
  `{"ok":true}`.
- `deno lint`: **passed** after explicit `type` attributes were added to the six starter
  UI buttons. A second Windows run checked 13 files without errors.
- The second Windows run also reconfirmed `fmt --check`, `check`, and `test`: **3 passed,
  0 failed**. VS Code still displayed a `Problems 40` badge; those editor diagnostics have
  not been triaged.
- GitHub Actions CI #1 succeeded for commit `48b286f` on 2026-11-21.
- B1 second migration and its tests remain unverified until Windows execution.

## My own log

Two real incidents have been documented so far. At least three more actual problems or
discoveries must be recorded before submitting; do not fabricate them.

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

## Bonus 18: Continuous integration

`.github/workflows/ci.yml` runs formatting, linting, type-checking and Deno tests on every
push and pull request. The first actual GitHub Actions run completed **successfully** on
2026-11-21 for commit `48b286f`:
https://github.com/TUGW59/sen0415-tasks-api/actions/runs/44916360728

## Bonuses not yet claimed

Bonus 1 (migrations) is prepared but needs the second generated SQL and test results.
Bonus 20 (Git repository) currently has one meaningful commit; further development commits
and final repository evidence are required. The other bonuses are tracked in
`docs/ASSIGNMENT5_MASTER_PLAN.md` and are not yet implemented.

## Submission hygiene

No `.env`, live keys/tokens, SQLite files, generated uploads, or `node_modules` in the
ZIP. Before submission fill student name/number and document real outputs.
