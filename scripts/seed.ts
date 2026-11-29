// TUGCE TOPUZ - 2200004231
// Bonus 5: reproducible and idempotent seed data for a local SQLite development DB.
import { count, eq } from "drizzle-orm";
import { hashPassword } from "../src/auth.ts";
import { loadConfig } from "../src/config.ts";
import { createDb, type Db, migrate } from "../src/db.ts";
import { tasks, users } from "../src/schema.ts";

export const DEMO_EMAILS = ["demo1@example.test", "demo2@example.test"] as const;
const STATUSES = ["todo", "in-progress", "done"] as const;
const PRIORITIES = ["low", "medium", "high"] as const;

/** Never seed production or a remotely hosted database. */
export function assertSafeSeedTarget(appEnv: string, databaseUrl: string): void {
  if (appEnv === "production") throw new Error("Seed refused: APP_ENV=production");
  if (!databaseUrl.startsWith("file:")) {
    throw new Error("Seed refused: only local file: SQLite databases are supported");
  }
}

/** Insert two demo users and ten tasks per user. Existing tasks are never overwritten. */
export async function seedDemoData(connection: Db, demoPassword: string): Promise<{
  usersCreated: number;
  tasksCreated: number;
}> {
  if (demoPassword.length < 8) {
    throw new Error("DEMO_SEED_PASSWORD must be at least 8 characters");
  }

  let usersCreated = 0;
  let tasksCreated = 0;
  for (const [index, email] of DEMO_EMAILS.entries()) {
    const existingUser = await connection.db.query.users.findFirst({
      where: eq(users.email, email),
    });
    if (!existingUser) {
      const hash = await hashPassword(demoPassword);
      await connection.db.insert(users).values({ email, passwordHash: hash })
        .onConflictDoNothing({ target: users.email });
      usersCreated++;
    }
    const user = await connection.db.query.users.findFirst({
      where: eq(users.email, email),
    });
    if (!user) throw new Error(`Could not load seed user ${email}`);

    const [row] = await connection.db.select({ total: count() }).from(tasks)
      .where(eq(tasks.userId, user.id));
    // Skip users with ANY tasks, including soft-deleted ones: no duplicates on rerun.
    if (Number(row?.total ?? 0) !== 0) continue;

    const entries = Array.from({ length: 10 }, (_, taskIndex) => ({
      userId: user.id,
      title: `Demo ${index + 1} - task ${taskIndex + 1}`,
      status: STATUSES[taskIndex % STATUSES.length],
      priority: PRIORITIES[(taskIndex + index) % PRIORITIES.length],
    }));
    await connection.db.insert(tasks).values(entries);
    tasksCreated += entries.length;
  }
  return { usersCreated, tasksCreated };
}

if (import.meta.main) {
  // Configuration and target checks happen BEFORE opening or migrating the database.
  const config = loadConfig(Deno.env.toObject());
  assertSafeSeedTarget(config.APP_ENV, config.DATABASE_URL);
  const password = Deno.env.get("DEMO_SEED_PASSWORD") ?? "";
  if (password.length < 8) {
    throw new Error(
      "Set DEMO_SEED_PASSWORD (8+ characters) in your local .env before seeding",
    );
  }
  const connection = createDb(config.DATABASE_URL);
  try {
    await migrate(connection);
    const result = await seedDemoData(connection, password);
    console.log(
      `Seed completed: ${result.usersCreated} users, ${result.tasksCreated} tasks created.`,
    );
    console.log(
      `Login as ${DEMO_EMAILS.join(" or ")} using your local DEMO_SEED_PASSWORD.`,
    );
  } finally {
    connection.client.close();
  }
}
