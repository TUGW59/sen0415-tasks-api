// TUGCE TOPUZ - 2200004231
// B9: role-protected, read-only administrator overview.
import type { Hono } from "hono";
import { asc } from "drizzle-orm";
import { requireRole } from "./auth.ts";
import type { Db } from "./db.ts";
import type { AppEnv } from "./http.ts";
import { users } from "./schema.ts";

export function registerAdminRoutes(app: Hono<AppEnv>, connection: Db) {
  app.get("/api/admin/users", requireRole("admin"), async (c) => {
    const rows = await connection.db.select({
      id: users.id,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    }).from(users).orderBy(asc(users.id));
    return c.json({ items: rows });
  });
}
