import type { Request, RequestHandler, CookieOptions } from "express";
import { env } from "../config/env.js";
import { currentUser, sessionId } from "../services/auth.js";

const secure = env.NODE_ENV === "production";
export const cookieName = secure ? "__Host-finora" : "finora";
export const cookieOptions: CookieOptions = {
  secure,
  httpOnly: true,
  sameSite: "lax",
  path: "/",
};
export function readSession(req: Request) {
  const raw = req.headers.cookie
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);
  return raw && /^[0-9a-f]{64}$/.test(raw) ? sessionId(raw) : undefined;
}
export const authenticated: RequestHandler = async (req, res, next) => {
  res.locals.user = await currentUser(readSession(req));
  next();
};
