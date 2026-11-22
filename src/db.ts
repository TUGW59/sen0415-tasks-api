// STUDENT NAME, STUDENT NUMBER
import { drizzle } from "drizzle-orm/libsql";
import { migrate as applyMigrations } from "drizzle-orm/libsql/migrator";
import { createClient } from "@libsql/client";
import * as schema from "./schema.ts";

export type Db = ReturnType<typeof createDb>;

/** Open a database. Tests use a separate temporary SQLite file. */
export function createDb(url: string, options: { logger?: boolean } = {}) {
  const client = createClient({ url });
  const db = drizzle(client, { schema, logger: options.logger ?? false });
  return { db, client };
}

/**
 * Apply versioned, Drizzle Kit-generated SQL, not handwritten CREATE TABLEs.
 * A fresh DB is required when switching from the starter's unversioned SQL.
 * The optional folder allows a test to apply only migration 0000 first.
 */
export async function migrate(
  { db }: Db,
  migrationsFolder = "./drizzle",
): Promise<void> {
  await applyMigrations(db, { migrationsFolder });
}
