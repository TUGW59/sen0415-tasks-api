// TUGCE TOPUZ - 2200004231
// R4/R5/R6 and Bonus 2: real request-level tests against isolated SQLite files.
import { assert, assertEquals } from "@std/assert";
import { eq } from "drizzle-orm";
import { tasks } from "../src/schema.ts";
import { freshAppContext } from "./helpers.ts";

type TestContext = Awaited<ReturnType<typeof freshAppContext>>;
const PASSWORD = "very-secure-pass-123";
const json = (method: string, value?: unknown) => ({
  method,
  headers: { "content-type": "application/json" },
  ...(value === undefined ? {} : { body: JSON.stringify(value) }),
});

async function login(ctx: TestContext, email: string) {
  const credentials = { email, password: PASSWORD };
  const registered = await ctx.app.request("/auth/register", json("POST", credentials));
  assertEquals(registered.status, 201);
  const signed = await ctx.app.request("/auth/login", json("POST", credentials));
  assertEquals(signed.status, 200);
  const result = await signed.json() as { token: string };
  return result.token;
}

function call(
  ctx: TestContext,
  token: string,
  method: string,
  path: string,
  body?: unknown,
) {
  return ctx.app.request(path, {
    ...json(method, body),
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
  });
}

async function createTask(
  ctx: TestContext,
  token: string,
  title: string,
  status = "todo",
) {
  const res = await call(ctx, token, "POST", "/api/tasks", { title, status });
  assertEquals(res.status, 201);
  return await res.json() as {
    id: number;
    userId: number;
    title: string;
    status: string;
    priority: string;
    deletedAt: null | number;
  };
}

Deno.test("R4: only a logged-in user can create a task", async () => {
  const ctx = await freshAppContext();
  try {
    const denied = await ctx.app.request(
      "/api/tasks",
      json("POST", { title: "Hidden task" }),
    );
    assertEquals(denied.status, 401);
    const token = await login(ctx, "create@example.test");
    const task = await createTask(ctx, token, "  Prepare a study plan  ");
    assertEquals(task.title, "Prepare a study plan");
    assertEquals(task.status, "todo");
    assertEquals(task.priority, "medium");
    assertEquals(task.deletedAt, null);
    assertEquals(task.userId, 1);
  } finally {
    await ctx.close();
  }
});

Deno.test("R4: GET returns an owned task and 404 for an unknown id", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await login(ctx, "get@example.test");
    const task = await createTask(ctx, token, "Read the rubric");
    const read = await call(ctx, token, "GET", `/api/tasks/${task.id}`);
    assertEquals(read.status, 200);
    assertEquals((await read.json()).title, "Read the rubric");
    const missing = await call(ctx, token, "GET", "/api/tasks/999999");
    assertEquals(missing.status, 404);
    assertEquals((await missing.json()).error, "not found");
  } finally {
    await ctx.close();
  }
});

Deno.test("R4: another user cannot read, edit or delete someone else's task", async () => {
  const ctx = await freshAppContext();
  try {
    const a = await login(ctx, "owner@example.test");
    const b = await login(ctx, "other@example.test");
    const task = await createTask(ctx, a, "Private assignment");
    const get = await call(ctx, b, "GET", `/api/tasks/${task.id}`);
    const put = await call(ctx, b, "PUT", `/api/tasks/${task.id}`, { title: "Stolen" });
    const del = await call(ctx, b, "DELETE", `/api/tasks/${task.id}`);
    assertEquals([get.status, put.status, del.status], [404, 404, 404]);
    for (const res of [get, put, del]) {
      assertEquals((await res.json()).error, "not found");
    }
    const original = await call(ctx, a, "GET", `/api/tasks/${task.id}`);
    assertEquals((await original.json()).title, "Private assignment");
  } finally {
    await ctx.close();
  }
});

Deno.test("R4: PUT updates title, status and priority", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await login(ctx, "update@example.test");
    const task = await createTask(ctx, token, "Draft");
    const res = await call(ctx, token, "PUT", `/api/tasks/${task.id}`, {
      title: "Final draft",
      status: "in-progress",
      priority: "high",
    });
    assertEquals(res.status, 200);
    const data = await res.json();
    assertEquals([data.title, data.status, data.priority], [
      "Final draft",
      "in-progress",
      "high",
    ]);
  } finally {
    await ctx.close();
  }
});

Deno.test("R5: invalid task status and blank title are 400 with Zod issue paths", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await login(ctx, "validate@example.test");
    for (const body of [{ title: "task", status: "blocked" }, { title: "   " }]) {
      const res = await call(ctx, token, "POST", "/api/tasks", body);
      assertEquals(res.status, 400);
      const parsed = await res.json();
      assertEquals(parsed.error, "validation failed");
      assert(Array.isArray(parsed.issues) && parsed.issues.length >= 1);
      assertEquals(parsed.requestId, res.headers.get("x-request-id"));
    }
  } finally {
    await ctx.close();
  }
});

Deno.test("R5: rejects forged userId, malformed JSON, and incomplete PUT body", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await login(ctx, "strict@example.test");
    const task = await createTask(ctx, token, "Initial");
    const injected = await call(ctx, token, "POST", "/api/tasks", {
      title: "X",
      userId: 99,
    });
    assertEquals(injected.status, 400);
    const incomplete = await call(ctx, token, "PUT", `/api/tasks/${task.id}`, {
      status: "done",
    });
    assertEquals(incomplete.status, 400);
    const malformed = await ctx.app.request("/api/tasks", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: "{invalid",
    });
    assertEquals(malformed.status, 400);
  } finally {
    await ctx.close();
  }
});

Deno.test("R6: page 2 returns the correct ordered tasks and full total", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await login(ctx, "page@example.test"); // also creates the welcome task
    for (let i = 1; i <= 5; i++) await createTask(ctx, token, `Study ${i}`);
    const res = await call(ctx, token, "GET", "/api/tasks?page=2&limit=2");
    assertEquals(res.status, 200);
    const data = await res.json();
    assertEquals([data.page, data.limit, data.total], [2, 2, 6]);
    assertEquals(data.items.map((x: { title: string }) => x.title), [
      "Study 2",
      "Study 3",
    ]);
    const defaultRes = await call(ctx, token, "GET", "/api/tasks");
    const defaults = await defaultRes.json();
    assertEquals([defaults.page, defaults.limit, defaults.total], [1, 20, 6]);
  } finally {
    await ctx.close();
  }
});

Deno.test("R6: status filter applies to items AND total", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await login(ctx, "filter@example.test");
    await createTask(ctx, token, "Done A", "done");
    await createTask(ctx, token, "Done B", "done");
    await createTask(ctx, token, "In progress", "in-progress");
    const response = await call(
      ctx,
      token,
      "GET",
      "/api/tasks?status=done&limit=1&page=2",
    );
    assertEquals(response.status, 200);
    const body = await response.json();
    assertEquals([body.total, body.items.length, body.items[0].title], [2, 1, "Done B"]);
  } finally {
    await ctx.close();
  }
});

Deno.test("R6/R5: invalid or unknown query values return 400, never 500", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await login(ctx, "badquery@example.test");
    for (
      const query of [
        "page=0",
        "page=nope",
        "limit=101",
        "limit=-1",
        "status=blocked",
        "sort=title",
        "page=1&page=2",
      ]
    ) {
      const result = await call(ctx, token, "GET", `/api/tasks?${query}`);
      assertEquals(result.status, 400);
      assertEquals((await result.json()).error, "validation failed");
    }
  } finally {
    await ctx.close();
  }
});

Deno.test("B2: DELETE hides a task without removing the row, restore brings it back", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await login(ctx, "restore@example.test");
    const task = await createTask(ctx, token, "Recover me");
    const deleted = await call(ctx, token, "DELETE", `/api/tasks/${task.id}`);
    assertEquals(deleted.status, 200);
    assertEquals(await deleted.json(), { ok: true });
    const [row] = await ctx.connection.db.select().from(tasks).where(
      eq(tasks.id, task.id),
    );
    assert(typeof row.deletedAt === "number" && row.deletedAt > 0);
    assertEquals((await call(ctx, token, "GET", `/api/tasks/${task.id}`)).status, 404);
    assertEquals(
      (await call(ctx, token, "PUT", `/api/tasks/${task.id}`, { title: "Updated" }))
        .status,
      404,
    );
    const list = await call(ctx, token, "GET", "/api/tasks");
    assert(!(await list.json()).items.some((t: { id: number }) => t.id === task.id));
    const restore = await call(ctx, token, "POST", `/api/tasks/${task.id}/restore`);
    assertEquals(restore.status, 200);
    assertEquals((await restore.json()).deletedAt, null);
    assertEquals((await call(ctx, token, "GET", `/api/tasks/${task.id}`)).status, 200);
  } finally {
    await ctx.close();
  }
});

Deno.test("B2: restore rejects active or other-user tasks (404)", async () => {
  const ctx = await freshAppContext();
  try {
    const a = await login(ctx, "restorea@example.test");
    const b = await login(ctx, "restoreb@example.test");
    const task = await createTask(ctx, a, "Protected restore");
    assertEquals(
      (await call(ctx, a, "POST", `/api/tasks/${task.id}/restore`)).status,
      404,
    );
    assertEquals((await call(ctx, a, "DELETE", `/api/tasks/${task.id}`)).status, 200);
    assertEquals(
      (await call(ctx, b, "POST", `/api/tasks/${task.id}/restore`)).status,
      404,
    );
    assertEquals(
      (await call(ctx, a, "POST", `/api/tasks/${task.id}/restore`)).status,
      200,
    );
    assertEquals(
      (await call(ctx, a, "POST", `/api/tasks/${task.id}/restore`)).status,
      404,
    );
  } finally {
    await ctx.close();
  }
});

Deno.test("R4: non-decimal and unsafe task ids do not reach SQL", async () => {
  const ctx = await freshAppContext();
  try {
    const token = await login(ctx, "id@example.test");
    for (
      const path of [
        "/api/tasks/1x",
        "/api/tasks/9999999999999999999999999",
        "/api/tasks/0",
      ]
    ) {
      const result = await call(ctx, token, "GET", path);
      assertEquals(result.status, 404);
      assertEquals((await result.json()).error, "not found");
    }
  } finally {
    await ctx.close();
  }
});
