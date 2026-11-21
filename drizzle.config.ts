// STUDENT NAME, STUDENT NUMBER
import { defineConfig } from "drizzle-kit";

// Drizzle Kit reads the canonical table definitions in src/schema.ts.
// Generate SQL first. Do not migrate an existing database made by the
// starter's handwritten CREATE TABLE statements: it has no migration history.
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: "file:./tasks.db" },
});
