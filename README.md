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

## Database migration work — Bonus 1 (preparation, not claimed)

We are switching from starter-written SQL toward Drizzle Kit migrations **in two verified
steps**. The current app intentionally still calls the handwritten `migrate()` so the
passing baseline remains usable. No migration has been generated yet and the bonus is
**not claimed**.

1. Run **only** `deno task db:generate` in the project root.
2. Confirm that `drizzle/0000_*.sql` plus `drizzle/meta/` were generated.
3. Read the generated SQL and compare it with the `users`, `sessions`, and `tasks` fields
   in `src/schema.ts`. Save these generated files.
4. **Do not run `deno task db:migrate` yet** on `tasks.db`: the old starter already
   created tables without Drizzle's migrations journal. Re-applying `CREATE TABLE` on top
   of those existing tables can fail.
5. After reviewing the first migration, add a nullable, purposeful `dueDate` field in a
   second project revision and run `db:generate` again. The next generated migration
   should perform an `ALTER TABLE`.
6. Only then switch `src/db.ts` and test helpers to the Drizzle migrator, using a
   **fresh** local database (preserve any existing `tasks.db` separately).

`drizzle.config.ts` and the `db:generate`/`db:migrate` tasks are scaffolding.
`deno task db:generate` does not need an `npm install` step. Generated migration files
must be committed, including Drizzle's metadata files.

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
- GitHub Actions CI has not run; no bonus is claimed yet.

## My own log

Only **one real incident** has been documented so far. At least four more actual problems
or discoveries must be recorded before submitting; do not fabricate them.

1. **2026-11-21 — Deno lint detected invalid starter UI buttons.** Command: `deno lint`.
   Exact error:
   ``error[jsx-button-has-type]: `button` elements must have a `type` attribute`` (six
   occurrences in `ui/src/App.tsx`, original lines 126, 127, 134, 149, 154, 155). Cause:
   project-wide lint checks the optional React UI as well. Chosen fix: add `type="button"`
   to Login/Register/Logout/Advance/Delete and `type="submit"` to Add. **Windows re-test
   passed** on 2026-11-21.

## Bonuses claimed

None yet. All 20 bonuses are tracked in `docs/ASSIGNMENT5_MASTER_PLAN.md`. Only add a
`Bonus N: Title` section once implemented, tested and documented.

## Submission hygiene

No `.env`, live keys/tokens, SQLite files, generated uploads, or `node_modules` in the
ZIP. Before submission fill student name/number and document real outputs.
