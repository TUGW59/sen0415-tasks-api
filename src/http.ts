// TUGCE TOPUZ - 2200004231
import type { Role } from "./auth.ts";
// STUDENT NAME, STUDENT NUMBER
// Shared Hono environment and the single Zod error shape.
import type { Context } from "hono";
import type { z } from "zod";

export type AppEnv = {
  Variables: {
    requestId: string;
    userId: number;
    role: Role;
  };
};

export function validationError(c: Context<AppEnv>, issues: z.ZodIssue[]) {
  return c.json({
    error: "validation failed",
    issues: issues.map(({ path, message }) => ({ path, message })),
    requestId: c.get("requestId"),
  }, 400);
}
