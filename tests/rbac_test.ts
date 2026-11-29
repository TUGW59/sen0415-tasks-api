// TUGCE TOPUZ - 2200004231
// B9: role initialization, 401/403/200 authorization and safe response shaping.
import { assert, assertEquals } from "@std/assert";
import { eq } from "drizzle-orm";
import { decodeJwt } from "jose";
import { users } from "../src/schema.ts";
import { freshAppContext } from "./helpers.ts";

const PASSWORD = "secure-admin-demo-pass";
const post = (email: string, extra: Record<string, unknown> = {}) => ({
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email, password: PASSWORD, ...extra }),
});
async function login(
  app: Awaited<ReturnType<typeof freshAppContext>>["app"],
  email: string,
) {
  const response = await app.request("/auth/login", post(email));
  assertEquals(response.status, 200);
  return (await response.json() as { token: string }).token;
}
const bearer = (token: string) => ({ headers: { authorization: `Bearer ${token}` } });

Deno.test("B9: role defaults to user; registration cannot self-select admin", async () => {
  const ctx = await freshAppContext();
  try {
    const rejected = await ctx.app.request(
      "/auth/register",
      post("bad@example.test", { role: "admin" }),
    );
    assertEquals(rejected.status, 400);
    const registered = await ctx.app.request(
      "/auth/register",
      post("normal@example.test"),
    );
    assertEquals(registered.status, 201);
    assertEquals(Object.keys(await registered.json()).sort(), ["email", "id"]);
    const [record] = await ctx.connection.db.select().from(users);
    assertEquals(record.role, "user");
  } finally {
    await ctx.close();
  }
});

Deno.test("B9: anonymous admin request is 401 and regular JWT is 403", async () => {
  const ctx = await freshAppContext();
  try {
    const anonymous = await ctx.app.request("/api/admin/users");
    assertEquals(anonymous.status, 401);
    await ctx.app.request("/auth/register", post("normal@example.test"));
    const token = await login(ctx.app, "normal@example.test");
    const denied = await ctx.app.request("/api/admin/users", bearer(token));
    assertEquals(denied.status, 403);
    assertEquals((await denied.json()).error, "forbidden");
    assertEquals(denied.headers.get("x-request-id")?.length, 36);
  } finally {
    await ctx.close();
  }
});

Deno.test("B9: promoted admin can read user list after re-login; no password hashes", async () => {
  const ctx = await freshAppContext();
  try {
    await ctx.app.request("/auth/register", post("admin@example.test"));
    await ctx.app.request("/auth/register", post("member@example.test"));
    const oldToken = await login(ctx.app, "admin@example.test");
    const [admin] = await ctx.connection.db.select().from(users)
      .where(eq(users.email, "admin@example.test"));
    await ctx.connection.db.update(users).set({ role: "admin" }).where(
      eq(users.id, admin.id),
    );
    // Signed role claims cannot be retroactively upgraded: a fresh login is required.
    assertEquals(
      (await ctx.app.request("/api/admin/users", bearer(oldToken))).status,
      403,
    );
    const token = await login(ctx.app, "admin@example.test");
    assertEquals(decodeJwt(token).role, "admin");
    const response = await ctx.app.request("/api/admin/users", bearer(token));
    assertEquals(response.status, 200);
    const data = await response.json() as { items: Array<Record<string, unknown>> };
    assertEquals(data.items.length, 2);
    assertEquals(data.items[0].role, "admin");
    assertEquals(data.items[1].role, "user");
    assert(data.items.every((user) => !Object.hasOwn(user, "passwordHash")));
  } finally {
    await ctx.close();
  }
});

Deno.test("B9: a client cannot bypass RBAC with an invented role header", async () => {
  const ctx = await freshAppContext();
  try {
    await ctx.app.request("/auth/register", post("normal@example.test"));
    const token = await login(ctx.app, "normal@example.test");
    const result = await ctx.app.request("/api/admin/users", {
      headers: { authorization: `Bearer ${token}`, "x-user-role": "admin" },
    });
    assertEquals(result.status, 403);
  } finally {
    await ctx.close();
  }
});
