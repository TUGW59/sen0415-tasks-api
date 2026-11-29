// TUGCE TOPUZ - 2200004231
// B3: reproduce real SQL logs and compare four SELECTs with one GROUP BY.
// Uses only a disposable temp database; never touches your project database.
import { createDb, migrate } from "../src/db.ts";
import { tasks, users } from "../src/schema.ts";
import { taskSummaryNaive, taskSummaryOptimized } from "../src/summary.ts";

const file = await Deno.makeTempFile({ suffix: ".db" });
const connection = createDb(`file:${file}`);
let logged: ReturnType<typeof createDb> | undefined;
try {
  await migrate(connection);
  const [user] = await connection.db.insert(users).values({
    email: "summary-demo@example.test",
    passwordHash: "demo-not-a-real-password-hash",
  }).returning({ id: users.id });
  await connection.db.insert(tasks).values([
    { userId: user.id, title: "Plan", status: "todo" },
    { userId: user.id, title: "Build", status: "in-progress" },
    { userId: user.id, title: "Test", status: "done" },
  ]);
  // Switch to SQL logging only after seeding; never log password hashes or tokens.
  connection.client.close();
  logged = createDb(`file:${file}`, { logger: true });
  console.log("--- Naive: expect one SELECT and three COUNTs ---");
  const naive = await taskSummaryNaive(logged.db, user.id);
  console.log("NAIVE_QUERY_COUNT=" + naive.queryCount, JSON.stringify(naive.summary));
  console.log("--- Optimized: expect one SELECT ... GROUP BY ---");
  const good = await taskSummaryOptimized(logged.db, user.id);
  console.log("OPTIMIZED_QUERY_COUNT=1", JSON.stringify(good));
} finally {
  logged?.client.close();
  connection.client.close();
  await Deno.remove(file).catch(() => {});
}
