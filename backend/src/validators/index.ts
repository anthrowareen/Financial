import { z } from "zod";
export const login = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(8).max(128),
});
export const register = login.extend({
  name: z.string().trim().min(1).max(80),
});
const currency = z.enum(["USD", "KHR"]);
const type = z.enum(["INCOME", "EXPENSE"]);
const date = z.iso.date().refine((d) => d >= "0001-01-01");
export const transaction = z.strictObject({
  type,
  currency,
  date,
  amount: z
    .string()
    .regex(/^\d{1,16}(\.\d{1,2})?$/)
    .refine((v) => /[1-9]/.test(v)),
  category: z.string().trim().min(1).max(60),
  description: z
    .string()
    .trim()
    .max(300)
    .nullish()
    .transform((v) => v || null),
});
export const filters = z
  .strictObject({
    type: type.optional(),
    currency: currency.optional(),
    from: date.optional(),
    to: date.optional(),
  })
  .refine((v) => !v.from || !v.to || v.from <= v.to, { path: ["from"] });
export const params = z.strictObject({ id: z.uuid() });
