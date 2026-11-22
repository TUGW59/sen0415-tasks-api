// STUDENT NAME, STUDENT NUMBER
import { assert, assertEquals, assertMatch, assertNotEquals } from "@std/assert";
import { eq } from "drizzle-orm";
import { decodeJwt } from "jose";
import { checkPassword, signToken, verifyToken } from "../src/auth.ts";
import { tasks, users } from "../src/schema.ts";
import { freshAppContext } from "./helpers.ts";

const SECRET = "test-jwt-secret-at-least-32-characters";
const EMAIL = "student@example.test";
const PASSWORD = "correct-password-123";
const requestJson = (method: string, data: unknown) => ({
  method,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(data),
});
const credentials = { email: EMAIL, password: PASSWORD };

Deno.test("R3: registration creates user with bcrypt hash and an atomic welcome task", async () => {
  const test = await freshAppContext();
  try {
    const response = await test.app.request(
      "/auth/register",
      requestJson("POST", credentials),
    );
    assertEquals(response.status, 201);
    const body = await response.json();
    assertEquals(body.email, EMAIL);
    assert(typeof body.id === "number");
    assertEquals(Object.keys(body).sort(), ["email", "id"]);
    const [saved] = await test.connection.db.select().from(users).where(
      eq(users.id, body.id),
    );
    assertNotEquals(saved.passwordHash, PASSWORD);
    assert(await checkPassword(PASSWORD, saved.passwordHash));
    const welcome = await test.connection.db.select().from(tasks).where(
      eq(tasks.userId, body.id),
    );
    assertEquals(welcome.length, 1);
    assertEquals(welcome[0].title, "Welcome — your first task");
  } finally {
    await test.close();
  }
});

Deno.test("R3: duplicate email returns 409, including mixed case", async () => {
  const test = await freshAppContext();
  try {
    assertEquals(
      (await test.app.request("/auth/register", requestJson("POST", credentials))).status,
      201,
    );
    const res = await test.app.request(
      "/auth/register",
      requestJson("POST", {
        email: "STUDENT@EXAMPLE.TEST",
        password: PASSWORD,
      }),
    );
    assertEquals(res.status, 409);
    assertEquals((await res.json()).error, "email already registered");
  } finally {
    await test.close();
  }
});

Deno.test("R5: bad registration body yields one error shape and Zod issues", async () => {
  const test = await freshAppContext();
  try {
    const res = await test.app.request(
      "/auth/register",
      requestJson("POST", { email: "bad", password: "123" }),
    );
    assertEquals(res.status, 400);
    const data = await res.json();
    assertEquals(data.error, "validation failed");
    assert(Array.isArray(data.issues));
    assert(data.issues.some((issue: { path: string[] }) => issue.path.includes("email")));
    assertEquals(data.requestId, res.headers.get("x-request-id"));
  } finally {
    await test.close();
  }
});

Deno.test("R5: malformed JSON is a 400, not a server error", async () => {
  const test = await freshAppContext();
  try {
    const res = await test.app.request("/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{bad-json",
    });
    assertEquals(res.status, 400);
    assertEquals((await res.json()).error, "validation failed");
  } finally {
    await test.close();
  }
});

Deno.test("R3/B7: login returns a valid signed one-hour JWT", async () => {
  const test = await freshAppContext();
  try {
    await test.app.request("/auth/register", requestJson("POST", credentials));
    const res = await test.app.request("/auth/login", requestJson("POST", credentials));
    assertEquals(res.status, 200);
    const { token } = await res.json();
    assertMatch(token, /^[^.]+\.[^.]+\.[^.]+$/);
    assertEquals(await verifyToken(token, SECRET), 1);
    const claims = decodeJwt(token);
    assertEquals(claims.sub, "1");
    assert(
      typeof claims.exp === "number" &&
        claims.exp > Math.floor(Date.now() / 1000),
    );
  } finally {
    await test.close();
  }
});

Deno.test("R3: wrong email and wrong password return the same 401 message", async () => {
  const test = await freshAppContext();
  try {
    await test.app.request("/auth/register", requestJson("POST", credentials));
    const wrongPassword = await test.app.request(
      "/auth/login",
      requestJson("POST", {
        email: EMAIL,
        password: "another-password",
      }),
    );
    const wrongEmail = await test.app.request(
      "/auth/login",
      requestJson("POST", {
        email: "missing@example.test",
        password: "another-password",
      }),
    );
    assertEquals(wrongPassword.status, 401);
    assertEquals(wrongEmail.status, 401);
    assertEquals((await wrongPassword.json()).error, (await wrongEmail.json()).error);
  } finally {
    await test.close();
  }
});

Deno.test("R3: /api/* needs a Bearer token", async () => {
  const test = await freshAppContext();
  try {
    const response = await test.app.request("/api/tasks");
    assertEquals(response.status, 401);
    assertEquals((await response.json()).error, "unauthorized");
    const valid = await signToken(1, SECRET);
    const withToken = await test.app.request("/api/not-yet-implemented", {
      headers: { authorization: `Bearer ${valid}` },
    });
    // Valid auth passes middleware; unknown /api/* route remains 404 until R4.
    assertEquals(withToken.status, 404);
  } finally {
    await test.close();
  }
});

Deno.test("B7: tampered JWT cannot authenticate", async () => {
  const test = await freshAppContext();
  try {
    const original = await signToken(1, SECRET);
    const pieces = original.split(".");
    pieces[2] = (pieces[2][0] === "A" ? "B" : "A") + pieces[2].slice(1);
    const response = await test.app.request("/api/tasks", {
      headers: { authorization: `Bearer ${pieces.join(".")}` },
    });
    assertEquals(response.status, 401);
  } finally {
    await test.close();
  }
});

Deno.test("B7: expired JWT cannot authenticate", async () => {
  const test = await freshAppContext();
  try {
    const expired = await signToken(1, SECRET, Math.floor(Date.now() / 1000) - 10);
    assertEquals(
      (await test.app.request("/api/tasks", {
        headers: { authorization: `Bearer ${expired}` },
      })).status,
      401,
    );
  } finally {
    await test.close();
  }
});

Deno.test("B7: a token signed with another secret cannot authenticate", async () => {
  const test = await freshAppContext();
  try {
    const foreign = await signToken(1, "some-other-secret-with-32-characters");
    assertEquals(
      (await test.app.request("/api/tasks", {
        headers: { authorization: `Bearer ${foreign}` },
      })).status,
      401,
    );
  } finally {
    await test.close();
  }
});

Deno.test("B15: five failures trigger 429 even if the next password is correct", async () => {
  let time = 1_000_000;
  const test = await freshAppContext({ now: () => time });
  try {
    await test.app.request("/auth/register", requestJson("POST", credentials));
    for (let i = 0; i < 5; i++) {
      const wrong = await test.app.request(
        "/auth/login",
        requestJson("POST", {
          email: EMAIL,
          password: "incorrect-password",
        }),
      );
      assertEquals(wrong.status, 401);
    }
    const limited = await test.app.request(
      "/auth/login",
      requestJson("POST", credentials),
    );
    assertEquals(limited.status, 429);
    assertEquals(limited.headers.get("Retry-After"), "60");
    time += 61_000;
    const afterWindow = await test.app.request(
      "/auth/login",
      requestJson("POST", credentials),
    );
    assertEquals(afterWindow.status, 200);
  } finally {
    await test.close();
  }
});

Deno.test("B10: request id is present in 404 header and error body", async () => {
  const test = await freshAppContext();
  try {
    const response = await test.app.request("/unknown-route");
    assertEquals(response.status, 404);
    const id = response.headers.get("x-request-id");
    assert(id && id.length >= 32);
    const data = await response.json();
    assertEquals(data.requestId, id);
    assertEquals(data.error, "not found");
  } finally {
    await test.close();
  }
});

Deno.test("B11: liveness and readiness both work with a migrated database", async () => {
  const test = await freshAppContext();
  try {
    const health = await test.app.request("/healthz");
    const ready = await test.app.request("/readyz");
    assertEquals(health.status, 200);
    assertEquals(ready.status, 200);
    assertEquals((await ready.json()).ready, true);
  } finally {
    await test.close();
  }
});

Deno.test("B2 transaction: failure when inserting welcome task rolls back user creation", async () => {
  const test = await freshAppContext();
  try {
    // Force the second transaction statement to fail, not the user insertion.
    await test.connection.client.execute("DROP TABLE tasks");
    const res = await test.app.request(
      "/auth/register",
      requestJson("POST", credentials),
    );
    assertEquals(res.status, 500);
    const usersLeft = await test.connection.db.select().from(users);
    assertEquals(usersLeft.length, 0);
  } finally {
    await test.close();
  }
});

Deno.test("B10: JSON access logs omit passwords and JWTs", async () => {
  const test = await freshAppContext();
  const originalLog = console.log;
  const lines: string[] = [];
  try {
    console.log = (...args: unknown[]) => {
      lines.push(args.map(String).join(" "));
    };
    await test.app.request("/auth/register", requestJson("POST", credentials));
    const response = await test.app.request(
      "/auth/login",
      requestJson("POST", credentials),
    );
    const { token } = await response.json();
    const output = lines.join("\n");
    assert(!output.includes(PASSWORD));
    assert(!output.includes(token));
    assert(lines.length >= 2);
    for (const line of lines) {
      const log = JSON.parse(line);
      assert(typeof log.requestId === "string");
      assert(typeof log.method === "string");
      assert(typeof log.status === "number");
    }
  } finally {
    console.log = originalLog;
    await test.close();
  }
});
