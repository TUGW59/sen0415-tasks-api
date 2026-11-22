// STUDENT NAME, STUDENT NUMBER
import { type AppOptions, createApp } from "../src/app.ts";
import { createDb, migrate } from "../src/db.ts";

/** Isolated test app, database and cleanup. No shared task/session data. */
export async function freshAppContext(options: AppOptions = {}) {
  const file = await Deno.makeTempFile({ suffix: ".db" });
  const connection = createDb(`file:${file}`);
  try {
    await migrate(connection);
  } catch (error) {
    connection.client.close();
    await Deno.remove(file).catch(() => {});
    throw error;
  }
  return {
    app: createApp(connection, {
      jwtSecret: "test-jwt-secret-at-least-32-characters",
      ...options,
    }),
    connection,
    async close() {
      connection.client.close();
      await Deno.remove(file).catch(() => {});
    },
  };
}

/** Retained for starter tests that only need app.request(...). */
export async function freshApp() {
  const { app } = await freshAppContext();
  return app;
}
