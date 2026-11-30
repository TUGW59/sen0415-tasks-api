// TUGCE TOPUZ - 2200004231
// Görev sahibi her SQL işleminde kontrol edilir; istemcinin gönderdiği userId'ye güvenmeyiz.
import type { Hono } from "hono";
import { and, asc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "./db.ts";
import type { AppEnv } from "./http.ts";
import { validationError } from "./http.ts";
import { tasks } from "./schema.ts";

export const TaskBodySchema = z.strictObject({
  title: z.string().trim().min(1).max(100),
  status: z.enum(["todo", "in-progress", "done"]).default("todo"),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

const positiveDecimal = z.string().regex(/^[1-9]\d*$/)
  .transform(Number).pipe(z.number().int().positive().refine(Number.isSafeInteger));

export const TaskListQuerySchema = z.strictObject({
  page: positiveDecimal.optional(),
  limit: positiveDecimal.pipe(z.number().max(100)).optional(),
  status: z.enum(["todo", "in-progress", "done"]).optional(),
});

function taskId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

// Başkasına ait veya silinmiş bir görevin kimliği bilinse bile erişim verilmez.
function activeOwnTask(id: number, userId: number) {
  return and(eq(tasks.id, id), eq(tasks.userId, userId), isNull(tasks.deletedAt));
}

export function registerTaskRoutes(app: Hono<AppEnv>, connection: Db) {
  // Bu rotalar kimlik doğrulama middleware'inden sonra tanımlanır.
  app.get("/api/tasks", async (c) => {
    const params = new URL(c.req.url).searchParams;
    const names = [...params.keys()];
    if (new Set(names).size !== names.length) {
      return c.json({
        error: "validation failed",
        issues: [{ path: [], message: "Query parameters must not be repeated" }],
        requestId: c.get("requestId"),
      }, 400);
    }
    const parsed = TaskListQuerySchema.safeParse(Object.fromEntries(params.entries()));
    if (!parsed.success) return validationError(c, parsed.error.issues);

    const { page = 1, limit = 20, status } = parsed.data;
    const userId = c.get("userId");
    const condition = and(
      eq(tasks.userId, userId),
      isNull(tasks.deletedAt),
      status === undefined ? undefined : eq(tasks.status, status),
    );
    // total yalnızca mevcut sayfayı değil, filtreye uyan bütün görevleri sayar.
    const [row] = await connection.db.select({ total: sql<number>`count(*)` })
      .from(tasks).where(condition);
    const items = await connection.db.select().from(tasks).where(condition)
      .orderBy(asc(tasks.id))
      .limit(limit).offset((page - 1) * limit);
    return c.json({ items, page, limit, total: Number(row?.total ?? 0) });
  });

  app.post("/api/tasks", async (c) => {
    const parsed = TaskBodySchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return validationError(c, parsed.error.issues);
    const [created] = await connection.db.insert(tasks).values({
      userId: c.get("userId"),
      ...parsed.data,
    }).returning();
    return c.json(created, 201);
  });

  app.get("/api/tasks/:id", async (c) => {
    const id = taskId(c.req.param("id"));
    if (id === null) {
      return c.json({ error: "not found", requestId: c.get("requestId") }, 404);
    }
    const [task] = await connection.db.select().from(tasks)
      .where(activeOwnTask(id, c.get("userId")));
    return task
      ? c.json(task)
      : c.json({ error: "not found", requestId: c.get("requestId") }, 404);
  });

  app.put("/api/tasks/:id", async (c) => {
    const id = taskId(c.req.param("id"));
    if (id === null) {
      return c.json({ error: "not found", requestId: c.get("requestId") }, 404);
    }
    const parsed = TaskBodySchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return validationError(c, parsed.error.issues);
    const [updated] = await connection.db.update(tasks).set(parsed.data)
      .where(activeOwnTask(id, c.get("userId"))).returning();
    return updated
      ? c.json(updated)
      : c.json({ error: "not found", requestId: c.get("requestId") }, 404);
  });

  app.delete("/api/tasks/:id", async (c) => {
    const id = taskId(c.req.param("id"));
    if (id === null) {
      return c.json({ error: "not found", requestId: c.get("requestId") }, 404);
    }
    const [deleted] = await connection.db.update(tasks)
      .set({ deletedAt: Math.floor(Date.now() / 1000) })
      .where(activeOwnTask(id, c.get("userId")))
      .returning({ id: tasks.id });
    return deleted
      ? c.json({ ok: true })
      : c.json({ error: "not found", requestId: c.get("requestId") }, 404);
  });

  // Geri yükleme için hem görev sahipliği hem de silinmiş olma şartı aranır.
  // Zaten aktif olan bir görevi ikinci kez geri yüklemeyiz.
  app.post("/api/tasks/:id/restore", async (c) => {
    const id = taskId(c.req.param("id"));
    if (id === null) {
      return c.json({ error: "not found", requestId: c.get("requestId") }, 404);
    }
    const [restored] = await connection.db.update(tasks)
      .set({ deletedAt: null })
      .where(
        and(
          eq(tasks.id, id),
          eq(tasks.userId, c.get("userId")),
          isNotNull(tasks.deletedAt),
        ),
      )
      .returning();
    return restored
      ? c.json(restored)
      : c.json({ error: "not found", requestId: c.get("requestId") }, 404);
  });
}
