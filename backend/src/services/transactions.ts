import type { z } from "zod";
import { Prisma } from "../generated/prisma/client.js";
import type { Currency, Kind } from "../generated/prisma/client.js";
import { db } from "../lib/db.js";
import type { transaction, filters } from "../validators/index.js";
import { today } from "./dates.js";

const select = {
  id: true,
  amount: true,
  currency: true,
  type: true,
  category: true,
  description: true,
  date: true,
} as const;
type Row = Prisma.TransactionGetPayload<{ select: typeof select }>;
type Input = z.infer<typeof transaction>;
const orderBy = [
  { date: "desc" },
  { createdAt: "desc" },
  { id: "desc" },
] as const;
function serialize(t: Row) {
  return {
    ...t,
    date: t.date.toISOString().slice(0, 10),
    amount: t.amount.toFixed(2),
  };
}
function data(t: Input) {
  return { ...t, amount: new Prisma.Decimal(t.amount), date: new Date(t.date) };
}
export async function list(userId: string, q: z.infer<typeof filters>) {
  const where = {
    userId,
    type: q.type,
    currency: q.currency,
    date: {
      gte: q.from ? new Date(q.from) : undefined,
      lte: q.to ? new Date(q.to) : undefined,
    },
  };
  const rows = await db.transaction.findMany({
    where,
    select,
    orderBy: [...orderBy],
  });
  return rows.map(serialize);
}
export async function get(userId: string, id: string) {
  return serialize(
    await db.transaction.findUniqueOrThrow({ where: { id, userId }, select }),
  );
}
export async function create(userId: string, input: Input) {
  return serialize(
    await db.transaction.create({ data: { userId, ...data(input) }, select }),
  );
}
export async function update(userId: string, id: string, input: Input) {
  return serialize(
    await db.transaction.update({
      where: { id, userId },
      data: data(input),
      select,
    }),
  );
}
export async function remove(userId: string, id: string) {
  await db.transaction.delete({ where: { id, userId }, select: { id: true } });
}

type Group = { currency: Currency; _sum: { amount: Prisma.Decimal | null } };
const Exact = Prisma.Decimal.clone({ precision: 48 });
export function totals(
  currency: Currency,
  all: (Group & { type: Kind })[],
  daily: Group[],
) {
  const sum = (type: Kind) =>
    new Exact(
      all
        .find((r) => r.currency === currency && r.type === type)
        ?._sum.amount?.toString() ?? "0",
    );
  const income = sum("INCOME"),
    expenses = sum("EXPENSE");
  return {
    income: income.toFixed(2),
    expenses: expenses.toFixed(2),
    balance: income.minus(expenses).toFixed(2),
    today:
      daily.find((r) => r.currency === currency)?._sum.amount?.toFixed(2) ??
      "0.00",
  };
}
export async function summary(userId: string) {
  const day = today();
  const [all, daily, recent] = await db.$transaction(
    [
      db.transaction.groupBy({
        by: ["type", "currency"],
        where: { userId },
        _sum: { amount: true },
      }),
      db.transaction.groupBy({
        by: ["currency"],
        where: { userId, date: new Date(day), type: "EXPENSE" },
        _sum: { amount: true },
      }),
      db.transaction.findMany({
        where: { userId },
        orderBy: [...orderBy],
        select,
        take: 5,
      }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  return {
    day,
    USD: totals("USD", all, daily),
    KHR: totals("KHR", all, daily),
    recent: recent.map(serialize),
  };
}
