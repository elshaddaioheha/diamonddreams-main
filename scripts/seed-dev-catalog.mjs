import "dotenv/config";
import { randomBytes, randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import pg from "pg";

const url = new URL(process.env.DATABASE_URL ?? "");
if (url.hostname !== "127.0.0.1" || url.port !== "55432" || url.pathname !== "/tebi_development") {
  throw new Error("This seed only runs against the project-local development database.");
}
const client = new pg.Client({ connectionString: url.toString() });
await client.connect();
try {
  const products = [
    ["demo-bridal-dress", "[Demo] Bridal dress", "Sample product for local storefront testing.", 12500000, "/bridal1.JPG", "bridal:dresses", 2],
    ["demo-diamond-girl-dress", "[Demo] Diamond Girl dress", "Sample product for local storefront testing.", 4500000, null, "girl:dresses", 3],
    ["demo-decor-piece", "[Demo] Decoration piece", "Sample decoration item for local storefront testing.", 1800000, "/decor1.JPG", "decor:decorations", 3],
    ["demo-diamond-girl-accessory", "[Demo] Diamond Girl accessory", "Sample product for local storefront testing.", 2000000, null, "girl:accessories", 0],
  ];
  for (const [slug, name, description, price, imageUrl, category, stock] of products) {
    await client.query('INSERT INTO "Product" (id, slug, name, description, price, "imageUrl", category, stock, published, "createdAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,now()) ON CONFLICT (slug) DO NOTHING', [randomUUID(), slug, name, description, price, imageUrl, category, stock]);
  }
  const email = "admin@tebi.local";
  const existing = await client.query('SELECT 1 FROM "User" WHERE email = $1', [email]);
  if (!existing.rowCount) {
    const password = randomBytes(18).toString("base64url");
    const hash = await bcrypt.hash(password, 12);
    const credentials = path.join(process.cwd(), ".local-postgres", "dev-admin.txt");
    writeFileSync(credentials, `Email: ${email}\nPassword: ${password}\n`, { mode: 0o600, flag: "wx" });
    await client.query('INSERT INTO "User" (id,email,"firstName","lastName","passwordHash",role,"createdAt") VALUES ($1,$2,$3,$4,$5,$6,now())', [randomUUID(), email, "Development", "Admin", hash, "ADMIN"]);
    console.log("Created a local-only admin account; credentials are in .local-postgres/dev-admin.txt.");
  }
  console.log("Local demo catalog is ready.");
} finally {
  await client.end();
}
