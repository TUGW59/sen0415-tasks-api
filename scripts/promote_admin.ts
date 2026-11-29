// TUGCE TOPUZ - 2200004231
// B9: explicit CLI-only promotion, never available as an HTTP endpoint.
import { eq } from "drizzle-orm";
import { createDb, migrate } from "../src/db.ts";
import { loadConfig } from "../src/config.ts";
import { users } from "../src/schema.ts";

const email = Deno.args[0]?.trim().toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage: deno task admin:promote registered@example.com");
  Deno.exit(2);
}
const config = loadConfig(Deno.env.toObject());
const connection = createDb(config.DATABASE_URL);
let promoted = false;
try {
  await migrate(connection);
  const [user] = await connection.db.update(users).set({ role: "admin" })
    .where(eq(users.email, email)).returning({ id: users.id, email: users.email });
  if (!user) {
    console.error("No registered account with that email. Register first; then promote.");
    promoted = false;
  } else {
    promoted = true;
    console.log(
      `Admin promoted: ${user.email} (user #${user.id}). Log in again for a new JWT.`,
    );
  }
} finally {
  connection.client.close();
}

if (!promoted) Deno.exit(1);
