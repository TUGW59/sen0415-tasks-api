// STUDENT NAME, STUDENT NUMBER
// Read and validate configuration once at boot; avoid scattered Deno.env.get calls.
import { z } from "zod";

const ConfigSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8000),
  DATABASE_URL: z.string().regex(/^(file:|libsql:|https:)/, "Unsupported database URL")
    .default("file:./tasks_migrated.db"),
  APP_ENV: z.enum(["development", "test", "production"]).default("development"),
  JWT_SECRET: z.string().min(8).default("dev-secret"),
});

export type Config = z.infer<typeof ConfigSchema>;

export function loadConfig(raw: Record<string, string | undefined>): Config {
  const parsed = ConfigSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(
      "Invalid configuration: " + parsed.error.issues.map(
        (issue) => `${issue.path.join(".")}: ${issue.message}`,
      ).join("; "),
    );
  }
  const cfg = parsed.data;
  if (
    cfg.APP_ENV === "production" &&
    (cfg.JWT_SECRET === "dev-secret" || cfg.JWT_SECRET === "change-me" ||
      cfg.JWT_SECRET.length < 32)
  ) {
    throw new Error(
      "Invalid configuration: production JWT_SECRET must be at least 32 characters and not a placeholder",
    );
  }
  return cfg;
}
