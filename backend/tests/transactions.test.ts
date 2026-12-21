import { expect, test } from "vitest";
import { account, client } from "./helpers.js";
import { Prisma } from "../src/generated/prisma/client.js";
import { today } from "../src/services/dates.js";
import { totals } from "../src/services/transactions.js";
const path = "/api/transactions",
  dashboard = "/api/dashboard/summary";
const item = {
  type: "EXPENSE",
  amount: "0.10",
  currency: "USD",
  date: today(),
  category: "Bus",
};
test("denies anonymous and cross-account operations", async () => {
  await client().get(path).expect(401);
  await client().post(path).send(item).expect(401);
  await client().get(dashboard).expect(401);
  const { agent: a } = await account(),
    { agent: b, user } = await account();
  await a
    .post(path)
    .send({ ...item, userId: user.id })
    .expect(400);
  const { body } = await a.post(path).send(item).expect(201);
  const url = path + "/" + body.id;
  await b.get(path).expect(200, []);
  await b.get(url).expect(404);
  await b
    .put(url)
    .send({ ...item, amount: "9" })
    .expect(404);
  await b.delete(url).expect(404);
  expect((await b.get(dashboard)).body).toMatchObject({
    recent: [],
    USD: { expenses: "0.00" },
  });
  await a.get(url).expect(200, body);
  await a
    .put(url)
    .send({ ...item, type: "INCOME", amount: "20", description: "refund" })
    .expect(200);
  expect((await a.get(url)).body).toMatchObject({
    amount: "20.00",
    description: "refund",
    type: "INCOME",
  });
  await a.delete(url).expect(204);
  await a.get(url).expect(404);
});
test("validates bodies, ids and filters", async () => {
  const { agent } = await account();
  for (const bad of [
    { currency: "EUR" },
    { type: "A" },
    { amount: "-1" },
    { date: "2026-02-29" },
    { category: " " },
    { description: "a".repeat(301) },
  ]) {
    await agent
      .post(path)
      .send({ ...item, ...bad })
      .expect(400);
  }
  await agent.get(path + "/no").expect(400);
  await agent.get(path + "?currency=X").expect(400);
  await agent.get(path + "?from=2025-01-02&to=2025-01-01").expect(400);
});
test("preserves cents, distinct balances, today's spending and filters", async () => {
  const { agent } = await account();
  for (const extra of [
    {},
    { amount: "0.20" },
    { amount: "1.55", type: "INCOME" },
    { currency: "KHR", amount: "1500" },
    { currency: "KHR", amount: "3000", date: "2020-01-02" },
    { currency: "KHR", amount: "20000", type: "INCOME" },
  ]) {
    await agent
      .post(path)
      .send({ ...item, ...extra })
      .expect(201);
  }
  const { body } = await agent.get(dashboard).expect(200);
  expect(body.USD).toEqual({
    balance: "1.25",
    income: "1.55",
    expenses: "0.30",
    today: "0.30",
  });
  expect(body.KHR).toEqual({
    balance: "15500.00",
    income: "20000.00",
    expenses: "4500.00",
    today: "1500.00",
  });
  expect(body.recent).toHaveLength(5);
  const filtered = await agent
    .get(path + "?from=2020-01-02&to=2020-01-02&currency=KHR&type=EXPENSE")
    .expect(200);
  expect(filtered.body).toHaveLength(1);
  expect(filtered.body[0].amount).toBe("3000.00");
});
test("balance stays precise for sums beyond JS safe integer range", () => {
  expect(
    totals(
      "USD",
      [
        {
          currency: "USD",
          type: "EXPENSE",
          _sum: { amount: new Prisma.Decimal("10000000000000000000.01") },
        },
      ],
      [],
    ).balance,
  ).toBe("-10000000000000000000.01");
});
