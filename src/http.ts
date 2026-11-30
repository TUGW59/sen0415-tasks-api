// TUGCE TOPUZ - 2200004231
import type { Role } from "./auth.ts";
import type { Context } from "hono";
import type { z } from "zod";

// Doğrulanmış kullanıcı bilgisi ve istek kimliği Hono bağlamında taşınır.
export type AppEnv = {
  Variables: {
    requestId: string;
    userId: number;
    role: Role;
  };
};

// Zod hatalarını bütün endpoint'lerde aynı JSON biçiminde döndürürüz.
export function validationError(c: Context<AppEnv>, issues: z.ZodIssue[]) {
  return c.json({
    error: "validation failed",
    issues: issues.map(({ path, message }) => ({ path, message })),
    requestId: c.get("requestId"),
  }, 400);
}
