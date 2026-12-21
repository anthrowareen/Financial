import type { RequestHandler } from "express";
import { login, register } from "../validators/index.js";
import { createUser, signIn, signOut } from "../services/auth.js";
import {
  readSession,
  cookieOptions,
  cookieName,
} from "../middleware/session.js";
export const signup: RequestHandler = async (req, res) => {
  res.status(201).json(await createUser(register.parse(req.body)));
};
export const signin: RequestHandler = async (req, res) => {
  const { user, token, expiresAt } = await signIn(
    login.parse(req.body),
    readSession(req),
  );
  res
    .cookie(cookieName, token, { ...cookieOptions, expires: expiresAt })
    .json(user);
};
export const logout: RequestHandler = async (req, res) => {
  await signOut(readSession(req));
  res.clearCookie(cookieName, cookieOptions).status(204).end();
};
