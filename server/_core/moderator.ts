import cookie from "cookie";
import { SignJWT, jwtVerify } from "jose";
import type { Request, Response } from "express";
import { ENV } from "./env.ts";

export const MODERATOR_COOKIE = "kindness_moderator";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14;

function sessionCookie(value: string, maxAge: number) {
  return `${MODERATOR_COOKIE}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

function secretKey() {
  return new TextEncoder().encode(ENV.moderatorPassword || ENV.cookieSecret);
}

export async function createModeratorSession(res: Response) {
  const token = await new SignJWT({ moderator: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey());
  res.setHeader("Set-Cookie", sessionCookie(token, SESSION_TTL_SECONDS));
}

export function clearModeratorSession(res: Response) {
  res.setHeader("Set-Cookie", sessionCookie("", 0));
}

export async function isModeratorRequest(req: Request) {
  const token = cookie.parse(req.headers.cookie || "")[MODERATOR_COOKIE];
  if (!token || !ENV.moderatorPassword) return false;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.moderator === true;
  } catch {
    return false;
  }
}
