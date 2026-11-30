// TUGCE TOPUZ - 2200004231
import { drizzle } from "drizzle-orm/libsql";
import { migrate as applyMigrations } from "drizzle-orm/libsql/migrator";
import { createClient } from "@libsql/client";
import * as schema from "./schema.ts";

export type Db = ReturnType<typeof createDb>;

/** Testler, gerçek görevleri etkilememek için ayrı bir SQLite dosyası kullanır. */
export function createDb(url: string, options: { logger?: boolean } = {}) {
  const client = createClient({ url });
  const db = drizzle(client, { schema, logger: options.logger ?? false });
  return { db, client };
}

/**
 * Migration'ları sırayla uygular; şema değişiklikleri sürümlü kalır.
 * Eski sürümsüz başlangıç veritabanından geçerken yeni bir DB gerekir.
 * Testlerde gerekirse yalnızca ilk migration'ı çalıştırabiliriz.
 */
export async function migrate(
  { db }: Db,
  migrationsFolder = "./drizzle",
): Promise<void> {
  await applyMigrations(db, { migrationsFolder });
}
