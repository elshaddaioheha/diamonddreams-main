import "dotenv/config";
import { readFileSync } from "node:fs";
import pg from "pg";

const url = new URL(process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "");
if (url.hostname !== "127.0.0.1" || url.port !== "55432" || url.pathname !== "/tebi_development") {
  throw new Error("This script only runs against the project-local development database.");
}
const sql = readFileSync("prisma/commerce-checkout.sql", "utf8");
const client = new pg.Client({ connectionString: url.toString() });
await client.connect();
try {
  await client.query(sql);
  console.log("Applied additive checkout schema to the local development database.");
} finally {
  await client.end();
}
