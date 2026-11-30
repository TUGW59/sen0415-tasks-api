// TUGCE TOPUZ - 2200004231
// JWT'nin imzası ve süresi doğrulanır; kullanıcının rolü de imzalı token'da taşınır.
import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";
import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "./http.ts";

export type Role = "user" | "admin";
export type AuthClaims = { userId: number; role: Role };

export const hashPassword = (plain: string) => bcrypt.hash(plain, 10);
export const checkPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

/** Rol bilgisi istekten değil, giriş sırasında veritabanından alınır. */
export function signToken(
  userId: number,
  jwtSecret: string,
  expiresAt = Math.floor(Date.now() / 1000) + 60 * 60,
  role: Role = "user",
): Promise<string> {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(new TextEncoder().encode(jwtSecret));
}

/** Süresi dolmuş, imzası geçersiz veya beklenmeyen algoritmalı token'ı reddederiz. */
export async function verifyClaims(
  token: string,
  jwtSecret: string,
): Promise<AuthClaims | null> {
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(jwtSecret), {
      algorithms: ["HS256"],
    });
    const id = Number(payload.sub);
    if (
      typeof payload.sub !== "string" || !/^\d+$/.test(payload.sub) ||
      !Number.isSafeInteger(id) || id <= 0 || typeof payload.exp !== "number" ||
      (payload.role !== "user" && payload.role !== "admin")
    ) {
      return null;
    }
    return { userId: id, role: payload.role };
  } catch {
    return null;
  }
}

/** Eski çağıran kodlarla uyum için yalnızca kullanıcı kimliğini döndürür. */
export async function verifyToken(
  token: string,
  jwtSecret: string,
): Promise<number | null> {
  return (await verifyClaims(token, jwtSecret))?.userId ?? null;
}

export function requireAuth(jwtSecret: string): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const authorization = c.req.header("authorization") ?? "";
    const token = /^Bearer\s+([^\s]+)$/i.exec(authorization)?.[1];
    const claims = token ? await verifyClaims(token, jwtSecret) : null;
    if (!claims) {
      return c.json({ error: "unauthorized", requestId: c.get("requestId") }, 401);
    }
    c.set("userId", claims.userId);
    c.set("role", claims.role);
    await next();
  };
}

/** Önce kimlik doğrulanır (401); gerekli rol yoksa 403 döneriz. */
export function requireRole(...roles: Role[]): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const role = c.get("role");
    if (!role) {
      return c.json({ error: "unauthorized", requestId: c.get("requestId") }, 401);
    }
    if (!roles.includes(role)) {
      return c.json({ error: "forbidden", requestId: c.get("requestId") }, 403);
    }
    await next();
  };
}
