import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll } from "vitest";
import { env } from "../src/config/env.js";
import { app } from "../src/app.js";
import { db } from "../src/lib/db.js";

if (env.NODE_ENV === "production")
  throw Error("Run tests only on a development database.");
export const headers = { Origin: env.APP_ORIGIN, "X-Finora": "1" };
export const client = () => request.agent(app).set(headers);
const emails: string[] = [];
export async function account() {
  const agent = client();
  const credentials = {
    email: randomUUID() + "@example.test",
    password: randomUUID(),
  };
  emails.push(credentials.email);
  const { body: user } = await agent
    .post("/api/auth/register")
    .send({ ...credentials, name: "Demo" })
    .expect(201);
  const response = await agent
    .post("/api/auth/login")
    .send(credentials)
    .expect(200);
  return {
    agent,
    credentials,
    user,
    cookie: response.headers["set-cookie"][0] as string,
  };
}
afterAll(async () => {
  await db.user.deleteMany({ where: { email: { in: emails } } });
  await db.$disconnect();
});
