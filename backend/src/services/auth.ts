import { createHmac, randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import type { z } from "zod";
import type { register, login } from "../validators/index.js";
import { env } from "../config/env.js";
import { db } from "../lib/db.js";
import { HttpError } from "../middleware/http.js";

const profile = { id: true, email: true, name: true };
export function sessionId(token: string) {
  return createHmac("sha256", env.SESSION_SECRET).update(token).digest("hex");
}
export async function createUser({
  email,
  name,
  password,
}: z.infer<typeof register>) {
  const passwordHash = await hash(password, {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
  return db.user.create({
    data: { email, name, passwordHash },
    select: profile,
  });
}
export async function signIn(
  { email, password }: z.infer<typeof login>,
  oldId?: string,
) {
  const account = await db.user.findUnique({ where: { email } });
  if (!account || !(await verify(account.passwordHash, password)))
    throw new HttpError(401, "Incorrect email or password.");
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const [, session] = await db.$transaction([
    db.session.deleteMany({
      where: {
        OR: [
          { expiresAt: { lte: new Date() } },
          ...(oldId ? [{ id: oldId }] : []),
        ],
      },
    }),
    db.session.create({
      data: { id: sessionId(token), userId: account.id, expiresAt },
      select: { user: { select: profile } },
    }),
  ]);
  return { user: session.user, token, expiresAt };
}
export async function currentUser(id?: string) {
  const session =
    id &&
    (await db.session.findUnique({
      where: { id, expiresAt: { gt: new Date() } },
      select: { user: { select: profile } },
    }));
  if (!session) throw new HttpError(401, "Please sign in.");
  return session.user;
}
export async function signOut(id?: string) {
  if (id) await db.session.deleteMany({ where: { id } });
}
