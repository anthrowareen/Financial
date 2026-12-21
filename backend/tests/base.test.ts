import { test, expect } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { env } from "../src/config/env.js";
import { login, transaction, filters } from "../src/validators/index.js";
import { today } from "../src/services/dates.js";
test("health and error format", async () => {
  await request(app).get("/api/health").expect(200, { status: "ok" });
  await request(app).get("/missing").expect(404, { error: "Route not found." });
  await request(app)
    .post("/api/auth/login")
    .set({
      Origin: env.APP_ORIGIN,
      "X-Finora": "1",
      "Content-Type": "application/json",
    })
    .send("{")
    .expect(400, { error: "Invalid JSON." });
});
test("email normalization and Cambodia midnight", () => {
  expect(login.parse({ email: " A@B.COM ", password: "12345678" }).email).toBe(
    "a@b.com",
  );
  expect(today(new Date("2026-01-01T17:00:00Z"))).toBe("2026-01-02");
  expect(
    filters.safeParse({ from: "2026-02-01", to: "2026-01-01" }).success,
  ).toBe(false);
});
test.each(["0", "-1", "0.00", "2.345", "1e2", 1.1, "NaN"])(
  "reject invalid amounts %s",
  (amount) => {
    expect(
      transaction.safeParse({
        amount,
        date: "2026-02-01",
        type: "INCOME",
        currency: "USD",
        category: "Pay",
      }).success,
    ).toBe(false);
  },
);
