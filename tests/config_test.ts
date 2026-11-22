// STUDENT NAME, STUDENT NUMBER
import { assertEquals, assertThrows } from "@std/assert";
import { loadConfig } from "../src/config.ts";

Deno.test("B11: configuration accepts a valid local port and DB", () => {
  const cfg = loadConfig({
    PORT: "8001",
    DATABASE_URL: "file:./tasks_migrated.db",
    JWT_SECRET: "change-me",
  });
  assertEquals(cfg.PORT, 8001);
  assertEquals(cfg.DATABASE_URL, "file:./tasks_migrated.db");
});

Deno.test("B11: configuration rejects out-of-range ports", () => {
  assertThrows(() => loadConfig({ PORT: "99999" }), Error, "Invalid configuration");
});

Deno.test("B11: production refuses a placeholder JWT secret", () => {
  assertThrows(
    () => loadConfig({ APP_ENV: "production", JWT_SECRET: "change-me" }),
    Error,
    "production JWT_SECRET",
  );
});
