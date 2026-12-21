import { test, expect } from "vitest";
import { account, client } from "./helpers.js";
import { db } from "../src/lib/db.js";
import { app } from "../src/app.js";
import request from "supertest";

test("registration, duplicate, login, restoration and revocation", async () => {
  const { agent, user, credentials, cookie } = await account();
  expect(cookie).toMatch(/HttpOnly/i);
  expect(cookie).toMatch(/SameSite=Lax/i);
  expect(user.passwordHash).toBeUndefined();
  expect(
    (await db.user.findUniqueOrThrow({ where: { id: user.id } })).passwordHash,
  ).toMatch(/^\$argon2id/);
  await client()
    .post("/api/auth/register")
    .send({ ...credentials, email: credentials.email.toUpperCase(), name: "A" })
    .expect(409);
  await client()
    .post("/api/auth/login")
    .send({ ...credentials, password: "incorrect" })
    .expect(401);
  await client().get("/api/auth/me").expect(401);
  const replay = () =>
    client().get("/api/auth/me").set("Cookie", cookie.split(";")[0]);
  await replay().expect(200, user);
  await agent.post("/api/auth/logout").send({}).expect(204);
  await replay().expect(401);
});
test("expired sessions fail and CSRF checks apply", async () => {
  const { agent, user } = await account();
  await agent
    .post("/api/auth/logout")
    .set("Origin", "https://example.com")
    .send({})
    .expect(403);
  await request(app).post("/api/auth/login").send({}).expect(403);
  await db.session.updateMany({
    where: { userId: user.id },
    data: { expiresAt: new Date(0) },
  });
  await agent.get("/api/auth/me").expect(401);
});
