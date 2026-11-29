// TUGCE TOPUZ - 2200004231
// B3: a one-query grouped summary, plus a deliberately inefficient demonstrator.
import { and, count, eq, isNull } from "drizzle-orm";
import type { Db } from "./db.ts";
import { tasks } from "./schema.ts";

export const STATUSES = ["todo", "in-progress", "done"] as const;
export type TaskSummary = Record<(typeof STATUSES)[number], number>;
const emptySummary = (): TaskSummary => ({ "todo": 0, "in-progress": 0, done: 0 });

/** Exactly one SELECT ... GROUP BY, independent of the number of tasks. */
export async function taskSummaryOptimized(
  db: Db["db"],
  userId: number,
): Promise<TaskSummary> {
  const rows = await db.select({ status: tasks.status, n: count() }).from(tasks)
    .where(and(eq(tasks.userId, userId), isNull(tasks.deletedAt)))
    .groupBy(tasks.status);
  const result = emptySummary();
  for (const row of rows) result[row.status] = Number(row.n);
  return result;
}

/** Teaching comparison: one list query + one COUNT per status = four SQL statements. */
export async function taskSummaryNaive(
  db: Db["db"],
  userId: number,
): Promise<{ summary: TaskSummary; queryCount: number }> {
  const active = and(eq(tasks.userId, userId), isNull(tasks.deletedAt));
  await db.select({ id: tasks.id }).from(tasks).where(active);
  const result = emptySummary();
  for (const status of STATUSES) {
    const [row] = await db.select({ n: count() }).from(tasks)
      .where(and(active, eq(tasks.status, status)));
    result[status] = Number(row?.n ?? 0);
  }
  return { summary: result, queryCount: 1 + STATUSES.length };
}
