import { test, expect, vi } from "vitest";
import { transaction } from "../src/validators/index.js";
test("production cookie uses the host prefix and secure attributes", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("APP_ORIGIN", "https://finora.example.test");
  try {
    const { cookieOptions, cookieName } =
      await import("../src/middleware/session.js");
    expect(cookieName).toBe("__Host-finora");
    expect(cookieOptions).toEqual({
      httpOnly: true,
      secure: true,
      path: "/",
      sameSite: "lax",
    });
  } finally {
    vi.unstubAllEnvs();
  }
});
test("limits precision without rounding valid amounts", () => {
  const input = {
    type: "INCOME",
    currency: "KHR",
    category: "Pay",
    date: "2024-02-29",
    amount: "9999999999999999.99",
  };
  expect(transaction.parse(input).amount).toBe(input.amount);
  expect(
    transaction.safeParse({ ...input, amount: "10000000000000000.00" }).success,
  ).toBe(false);
});
