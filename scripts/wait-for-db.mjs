import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { Client } from "pg";
import { parse } from "dotenv";

// The Windows shortcut must never migrate an external database.
if (process.env.DIRECT_URL || process.env.DATABASE_URL)
  throw Error("Unset database overrides before using the local shortcut.");
for (let attempt = 0; attempt < 90; attempt++) {
  const file = await readFile("backend/.env", "utf8").catch(() => null);
  if (file) {
    const { DATABASE_URL, DIRECT_URL, NODE_ENV } = parse(file);
    const url = new URL(DATABASE_URL);
    if (
      NODE_ENV !== "development" ||
      url.hostname !== "127.0.0.1" ||
      url.port !== "55432" ||
      DIRECT_URL !== DATABASE_URL
    )
      throw Error("Expected local Finora development settings.");
    const db = new Client({
      connectionString: DATABASE_URL,
      connectionTimeoutMillis: 1000,
    });
    try {
      await db.connect();
      await db.query("SELECT 1");
      console.log("Local PostgreSQL is ready.");
      break;
    } catch (error) {
      if (attempt === 89) throw error;
    } finally {
      await db.end();
    }
  } else if (attempt === 89)
    throw Error("Local database configuration not created.");
  await delay(500);
}
