// STUDENT NAME, STUDENT NUMBER
import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { createDb, migrate } from "./db.ts";

const config = loadConfig(Deno.env.toObject());
const connection = createDb(config.DATABASE_URL);
await migrate(connection);

Deno.serve(
  { port: config.PORT },
  createApp(connection, { jwtSecret: config.JWT_SECRET }).fetch,
);
