// TUGCE TOPUZ - 2200004231
// B3: grouped SQL counts, ownership, soft-delete and naive-vs-optimized comparison.
import { assertEquals } from "@std/assert";
import { eq } from "drizzle-orm";
import { taskSummaryNaive, taskSummaryOptimized } from "../src/summary.ts";
import { tasks } from "../src/schema.ts";
import { freshAppContext } from "./helpers.ts";

const PASSWORD = "summary-demo-pass";
const credentials = (email: string) => ({ email, password: PASSWORD });
const post = (data: unknown) => ({
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(data),
});

async function registerAndLogin(
  ctx: Awaited<ReturnType<typeof freshAppContext>>,
  email: string,
) {
  assertEquals(
    (await ctx.app.request("/auth/register", post(credentials(email)))).status,
    201,
  );
  const response = await ctx.app.request("/auth/login", post(credentials(email)));
  assertEquals(response.status, 200);
  return (await response.json() as { token: string }).token;
}
function authorized(token: string) {
  return { headers: { authorization: `Bearer ${token}` } };
}

Deno.test("B3: summary groups statuses for owner, excluding deleted tasks", async () => {
  const ctx = await freshAppContext();
  try {
    const owner = await registerAndLogin(ctx, "sum-owner@example.test");
    const other = await registerAndLogin(ctx, "sum-other@example.test");
    const todo = await ctx.app.request("/api/tasks", {
      ...post({ title: "Delete this" }),
      ...authorized(owner),
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${owner}` },
    });
    assertEquals(todo.status, 201);
    const id = (await todo.json() as { id: number }).id;
    assertEquals(
      (await ctx.app.request(`/api/tasks/${id}`, {
        method: "DELETE",
        ...authorized(owner),
      })).status,
      200,
    );
    for (const status of ["done", "done", "in-progress"]) {
      assertEquals(
        (await ctx.app.request("/api/tasks", {
          ...post({ title: `Status ${status}`, status }),
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${owner}`,
          },
        })).status,
        201,
      );
    }
    await ctx.app.request("/api/tasks", {
      ...post({ title: "Other private done", status: "done" }),
      headers: { "content-type": "application/json", authorization: `Bearer ${other}` },
    });
    const response = await ctx.app.request("/api/me/summary", authorized(owner));
    assertEquals(response.status, 200);
    assertEquals(await response.json(), { todo: 1, "in-progress": 1, done: 2 });
  } finally {
    await ctx.close();
  }
});

Deno.test("B3: summary is protected (401)", async () => {
  const ctx = await freshAppContext();
  try {
    assertEquals((await ctx.app.request("/api/me/summary")).status, 401);
  } finally {
    await ctx.close();
  }
});

Deno.test("B3: one-query summary equals four-query teaching version", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await registerAndLogin(ctx, "compare@example.test");
    const owner = await ctx.connection.db.query.users.findFirst({
      where: (user, { eq }) => eq(user.email, "compare@example.test"),
    });
    if (!owner) throw new Error("Test user missing");
    await ctx.connection.db.insert(tasks).values([
      { userId: owner.id, title: "A", status: "done" },
      { userId: owner.id, title: "B", status: "in-progress" },
    ]);
    const naive = await taskSummaryNaive(ctx.connection.db, owner.id);
    const optimal = await taskSummaryOptimized(ctx.connection.db, owner.id);
    assertEquals(naive.queryCount, 4);
    assertEquals(naive.summary, optimal);
    assertEquals(optimal, { todo: 1, "in-progress": 1, done: 1 });
    const response = await ctx.app.request("/api/me/summary", authorized(token));
    assertEquals(await response.json(), optimal);
    const stored = await ctx.connection.db.select({ id: tasks.id }).from(tasks)
      .where(eq(tasks.userId, owner.id));
    assertEquals(stored.length, 3);
  } finally {
    await ctx.close();
  }
});
