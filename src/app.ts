// TUGCE TOPUZ - 2200004231
import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { checkPassword, hashPassword, requireAuth, signToken } from "./auth.ts";
import type { Db } from "./db.ts";
import type { AppEnv } from "./http.ts";
import { validationError } from "./http.ts";
import { tasks, users } from "./schema.ts";
import { registerTaskRoutes } from "./task_routes.ts";
import { registerAdminRoutes } from "./admin_routes.ts";
import { taskSummaryOptimized } from "./summary.ts";

const Credentials = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(8).max(72),
});

export type AppOptions = {
  jwtSecret?: string;
  now?: () => number;
};

/** Hatalı giriş sayacı yalnızca bu sunucu örneğinde tutulur. */
export function createApp(connection: Db, options: AppOptions = {}) {
  const app = new Hono<AppEnv>();
  const jwtSecret = options.jwtSecret ?? "dev-secret";
  const now = options.now ?? Date.now;
  const failures = new Map<string, { count: number; resetAt: number }>();

  // İstek kimliğiyle yanıtı ilgili sunucu loguyla eşleştirebiliriz.
  // Parola ve JWT sızmasın diye yalnızca istek bilgilerini kaydediyoruz.
  app.use("*", async (c, next) => {
    const requestId = crypto.randomUUID();
    c.set("requestId", requestId);
    c.header("x-request-id", requestId);
    const started = performance.now();
    let threw = false;
    try {
      await next();
    } catch (error) {
      threw = true;
      throw error;
    } finally {
      console.log(JSON.stringify({
        requestId,
        method: c.req.method,
        path: c.req.path,
        status: threw ? 500 : c.res.status,
        ms: Math.round(performance.now() - started),
      }));
    }
  });

  app.get("/health", (c) => c.json({ ok: true }));
  app.get("/healthz", (c) => c.json({ ok: true }));
  app.get("/readyz", async (c) => {
    try {
      await connection.client.execute("SELECT 1");
      return c.json({ ready: true });
    } catch {
      return c.json({ error: "not ready", requestId: c.get("requestId") }, 503);
    }
  });

  app.post("/auth/register", async (c) => {
    const parsed = Credentials.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return validationError(c, parsed.error.issues);
    const { email, password } = parsed.data;

    const exists = await connection.db.query.users.findFirst({
      where: eq(users.email, email),
    });
    if (exists) {
      return c.json(
        { error: "email already registered", requestId: c.get("requestId") },
        409,
      );
    }

    const passwordHash = await hashPassword(password);
    try {
      // Kullanıcı ve ilk görev birlikte kaydolur; biri hata verirse ikisi de geri alınır.
      const registered = await connection.db.transaction(async (tx) => {
        const [user] = await tx.insert(users).values({ email, passwordHash }).returning({
          id: users.id,
          email: users.email,
        });
        await tx.insert(tasks).values({
          userId: user.id,
          title: "Welcome — your first task",
        });
        return user;
      });
      return c.json(registered, 201);
    } catch (error) {
      // Eşzamanlı iki kayıt ön kontrolden geçebilir; UNIQUE kısıtı tekrarı engeller.
      const message = error instanceof Error ? error.message : "";
      if (
        /UNIQUE constraint failed.*users\.email|SQLITE_CONSTRAINT_UNIQUE/i.test(message)
      ) {
        return c.json({
          error: "email already registered",
          requestId: c.get("requestId"),
        }, 409);
      }
      throw error;
    }
  });

  app.post("/auth/login", async (c) => {
    const parsed = Credentials.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return validationError(c, parsed.error.issues);
    const { email, password } = parsed.data;
    const current = now();
    const failure = failures.get(email);
    if (failure && failure.resetAt > current && failure.count >= 5) {
      const retrySeconds = Math.max(1, Math.ceil((failure.resetAt - current) / 1000));
      c.header("Retry-After", String(retrySeconds));
      return c.json(
        { error: "too many login attempts", requestId: c.get("requestId") },
        429,
      );
    }
    if (failure && failure.resetAt <= current) failures.delete(email);

    const user = await connection.db.query.users.findFirst({
      where: eq(users.email, email),
    });
    const correct = user ? await checkPassword(password, user.passwordHash) : false;
    if (!user || !correct) {
      const entry = failures.get(email);
      if (entry && entry.resetAt > current) entry.count++;
      else failures.set(email, { count: 1, resetAt: current + 60_000 });
      return c.json(
        { error: "invalid email or password", requestId: c.get("requestId") },
        401,
      );
    }

    failures.delete(email);
    return c.json({ token: await signToken(user.id, jwtSecret, undefined, user.role) });
  });

  app.use("/api/*", requireAuth(jwtSecret));
  // Görev rotaları, JWT doğrulamasından sonra devreye girer.
  registerTaskRoutes(app, connection);
  // Özet yalnızca oturum açan kullanıcının silinmemiş görevlerini sayar.
  app.get("/api/me/summary", async (c) => {
    const summary = await taskSummaryOptimized(connection.db, c.get("userId"));
    return c.json(summary);
  });
  // Admin yanıtında bile parola özetlerini paylaşmıyoruz.
  registerAdminRoutes(app, connection);
  app.notFound((c) => c.json({ error: "not found", requestId: c.get("requestId") }, 404));
  app.onError((_error, c) => {
    // SQL hatası veya stack trace istemciye aktarılmaz; gizli bilgi içerebilir.
    // Logda yalnızca olay türünü ve istek kimliğini tutuyoruz.
    console.error(
      JSON.stringify({ requestId: c.get("requestId"), event: "internal_error" }),
    );
    return c.json({ error: "internal error", requestId: c.get("requestId") }, 500);
  });
  return app;
}
