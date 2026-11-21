// STUDENT NAME, STUDENT NUMBER
import { assert, assertEquals, assertRejects } from "@std/assert";
import { eq } from "drizzle-orm";
import { createDb, migrate } from "../src/db.ts";
import { tasks, users } from "../src/schema.ts";

/** A database test uses its own SQLite file and deletes it after closing. */
async function withFreshDb(work: (db: ReturnType<typeof createDb>) => Promise<void>) {
  const file = await Deno.makeTempFile({ suffix: ".db" });
  const connection = createDb(`file:${file}`);
  try {
    await migrate(connection);
    await work(connection);
  } finally {
    connection.client.close();
    await Deno.remove(file).catch(() => {});
  }
}

Deno.test("R2: inserting a task uses SQL defaults and preserves ownership", async () => {
  await withFreshDb(async ({ db }) => {
    const [user] = await db.insert(users).values({
      email: "schema@example.test",
      passwordHash: "not-used-in-this-schema-test",
    }).returning({ id: users.id });
    const [newTask] = await db.insert(tasks).values({
      userId: user.id,
      title: "Write my own migration notes",
    }).returning();

    assertEquals(newTask.userId, user.id);
    assertEquals(newTask.status, "todo");
    assertEquals(newTask.priority, "medium");
    assert(typeof newTask.createdAt === "number" && newTask.createdAt > 0);

    const [stored] = await db.select().from(tasks).where(eq(tasks.id, newTask.id));
    assertEquals(stored.title, "Write my own migration notes");
  });
});

Deno.test("R2: SQLite rejects an invalid task status", async () => {
  await withFreshDb(async ({ db, client }) => {
    const [user] = await db.insert(users).values({
      email: "constraint@example.test",
      passwordHash: "not-used-in-this-schema-test",
    }).returning({ id: users.id });

    await assertRejects(() =>
      client.execute({
        sql: "INSERT INTO tasks (user_id, title, status, priority) VALUES (?, ?, ?, ?)",
        args: [user.id, "Invalid status test", "blocked", "medium"],
      })
    );
  });
});
