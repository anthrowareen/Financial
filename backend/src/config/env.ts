import { config } from "dotenv";
import { z } from "zod";
config({ quiet: true });
const schema = z
  .object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    SESSION_SECRET: z.string().min(32),
    APP_ORIGIN: z
      .url({ protocol: /^https?$/ })
      .refine((v) => new URL(v).origin === v),
  })
  .refine(
    (e) => e.NODE_ENV !== "production" || e.APP_ORIGIN.startsWith("https://"),
  );
const result = schema.safeParse(process.env);
if (!result.success)
  throw Error(
    "Invalid backend configuration. Check .env.example and use HTTPS in production.",
  );
export const env = result.data;
