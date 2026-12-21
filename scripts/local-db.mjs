import {
  existsSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  unlinkSync,
} from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import { spawn, execFileSync } from "node:child_process";

const data = resolve(".local/data");
const bin = resolve("node_modules/@embedded-postgres/windows-x64/native/bin");
const envFile = "backend/.env";
const port = 55432;
if (!existsSync(bin + "/initdb.exe"))
  throw Error(
    "This shortcut needs Windows x64. For an external database see README.md.",
  );
mkdirSync(".local", { recursive: true });
if (!existsSync(envFile)) {
  if (existsSync(data + "/PG_VERSION"))
    throw Error("Restore backend/.env for the existing database.");
  const random = () => randomBytes(32).toString("hex");
  const url =
    "postgresql://finora:" + random() + "@127.0.0.1:" + port + "/postgres";
  writeFileSync(
    envFile,
    [
      "DATABASE_URL=" + url,
      "DIRECT_URL=" + url,
      "SESSION_SECRET=" + random(),
      "APP_ORIGIN=http://localhost:5173",
      "NODE_ENV=development",
      "",
    ].join("\n"),
    { flag: "wx" },
  );
}
const lines = readFileSync(envFile, "utf8").split(/\r?\n/);
const url = new URL(
  lines.find((l) => l.startsWith("DATABASE_URL="))?.slice(13),
);
if (
  url.hostname !== "127.0.0.1" ||
  url.port !== String(port) ||
  url.username !== "finora" ||
  !lines.includes("DIRECT_URL=" + url.href)
)
  throw Error("Local database settings differ. See README.md.");
if (!existsSync(data + "/PG_VERSION")) {
  const file = resolve(".local/init-password");
  writeFileSync(file, url.password, { flag: "wx" });
  try {
    execFileSync(
      bin + "/initdb.exe",
      [
        "-D",
        data,
        "-U",
        "finora",
        "--auth=scram-sha-256",
        "--pwfile=" + file,
        "--encoding=UTF8",
        "--locale=C",
      ],
      { stdio: "inherit" },
    );
  } finally {
    unlinkSync(file);
  }
}
const server = spawn(
  bin + "/postgres.exe",
  ["-D", data, "-p", String(port), "-h", "127.0.0.1"],
  { stdio: "inherit" },
);
server.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
