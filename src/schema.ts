// TUGCE TOPUZ - 2200004231
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// Kullanıcı rolünü veritabanında tutuyoruz; istemcinin gönderdiği role güvenmiyoruz.
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  // B9 RBAC: existing accounts receive the least-privileged role in migration 0002.
  role: text("role", { enum: ["user", "admin"] }).notNull().default("user"),
  // A SQL default runs for every row. A JavaScript Date.now() here would run once.
  createdAt: integer("created_at").notNull().default(sql`(strftime('%s','now'))`),
});

// Eski migration'larla uyum için sessions tablosu duruyor.
// Girişte artık session oluşturmak yerine imzalı JWT kullanıyoruz.
export const sessions = sqliteTable("sessions", {
  token: text("token").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  expiresAt: integer("expires_at").notNull(),
});

// Required task record. Keep the Drizzle description and the SQL migration aligned.
// Status/priority constraints are enforced at both TypeScript and SQLite levels.
export const tasks = sqliteTable(
  "tasks",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id").notNull().references(() => users.id),
    title: text("title").notNull(),
    status: text("status", { enum: ["todo", "in-progress", "done"] })
      .notNull().default("todo"),
    priority: text("priority", { enum: ["low", "medium", "high"] })
      .notNull().default("medium"),
    createdAt: integer("created_at").notNull().default(sql`(strftime('%s','now'))`),
    // deletedAt boş olabilir; böylece eski görevler migration sonrası da geçerli kalır.
    deletedAt: integer("deleted_at"),
  },
  (table) => [
    check("tasks_status_check", sql`${table.status} IN ('todo', 'in-progress', 'done')`),
    check("tasks_priority_check", sql`${table.priority} IN ('low', 'medium', 'high')`),
  ],
);
