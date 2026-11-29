// TUGCE TOPUZ - 2200004231
import { assert, assertEquals, assertThrows } from "@std/assert";
import { count, eq } from "drizzle-orm";
import { checkPassword } from "../src/auth.ts";
import { createDb, migrate } from "../src/db.ts";
import { tasks, users } from "../src/schema.ts";
import { assertSafeSeedTarget, DEMO_EMAILS, seedDemoData } from "../scripts/seed.ts";

Deno.test("B5: seed creates two hashed demo users and twenty tasks exactly once", async () => {
  const file = await Deno.makeTempFile({ suffix: ".db" });
  const connection = createDb(`file:${file}`);
  try {
    await migrate(connection);
    assertEquals(await seedDemoData(connection, "local-demo-password"), {
      usersCreated: 2,
      tasksCreated: 20,
    });
    assertEquals(await seedDemoData(connection, "local-demo-password"), {
      usersCreated: 0,
      tasksCreated: 0,
    });

    const [userCount] = await connection.db.select({ n: count() }).from(users);
    const [taskCount] = await connection.db.select({ n: count() }).from(tasks);
    assertEquals(Number(userCount.n), 2);
    assertEquals(Number(taskCount.n), 20);

    const firstUser = await connection.db.query.users.findFirst({
      where: eq(users.email, DEMO_EMAILS[0]),
    });
    assert(firstUser);
    assert(firstUser.passwordHash !== "local-demo-password");
    assertEquals(
      await checkPassword("local-demo-password", firstUser.passwordHash),
      true,
    );
  } finally {
    connection.client.close();
    await Deno.remove(file).catch(() => {});
  }
});

Deno.test("B5: refuses production and remote database URLs", () => {
  assertThrows(
    () => assertSafeSeedTarget("production", "file:./test.db"),
    Error,
    "production",
  );
  assertThrows(
    () => assertSafeSeedTarget("development", "libsql://prod.example"),
    Error,
    "local file",
  );
});
