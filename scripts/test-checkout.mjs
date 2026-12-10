import "dotenv/config";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import pg from "pg";

const url = new URL(process.env.DATABASE_URL ?? "");
if (url.hostname !== "127.0.0.1" || url.port !== "55432" || url.pathname !== "/tebi_development") throw new Error("Only the project-local database may be used.");
const client = new pg.Client({ connectionString: url.toString() });
await client.connect();
const products = [randomUUID(), randomUUID()];
const orders = [randomUUID(), randomUUID()];
const references = orders.map(() => `dd_order_${randomBytes(16).toString("hex")}`);
try {
  for (let i = 0; i < 2; i++) {
    await client.query('INSERT INTO "Product" (id,slug,name,description,price,category,stock,published,"createdAt") VALUES ($1,$2,$3,$4,10000,$5,0,true,now())', [products[i], `test-${products[i]}`, "[Test] Temporary product", "Local test", "girl:tests"]);
    await client.query(`INSERT INTO "Order" (id,total,status,"paystackRef","guestToken","paymentMethod","expiresAt","createdAt") VALUES ($1,10000,'PENDING',$2,$3,'online',(now() AT TIME ZONE 'UTC') + ($4 * interval '1 minute'),now())`, [orders[i], references[i], randomBytes(32).toString("hex"), i === 0 ? -1 : 10]);
    await client.query('INSERT INTO "OrderItem" (id,"orderId","productId",quantity,"unitPrice") VALUES ($1,$2,$3,1,10000)', [randomUUID(), orders[i], products[i]]);
  }
  const responses = await Promise.all([fetch("http://127.0.0.1:3000/girl"), fetch("http://127.0.0.1:3000/girl")]);
  if (responses.some((response) => !response.ok)) throw new Error("Storefront expiry trigger failed.");
  let result = await client.query('SELECT o.status,p.stock FROM "Order" o JOIN "OrderItem" i ON i."orderId"=o.id JOIN "Product" p ON p.id=i."productId" WHERE o.id=$1', [orders[0]]);
  if (result.rows[0].status !== "EXPIRED" || result.rows[0].stock !== 1) throw new Error(`Expiry failed: ${JSON.stringify(result.rows[0])}`);
  console.log("Expired stock hold released once under concurrent requests.");

  async function sendEvent(reference, amount, expectedStatus = 200) {
    const body = JSON.stringify({ event: "charge.success", data: { status: "success", reference, amount, currency: "NGN", metadata: { kind: "shop" } } });
    const signature = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(body).digest("hex");
    const response = await fetch("http://127.0.0.1:3000/api/payments/webhook", { method: "POST", headers: { "content-type": "application/json", "x-paystack-signature": signature }, body });
    if (response.status !== expectedStatus) throw new Error(`Webhook returned ${response.status}, expected ${expectedStatus}.`);
  }
  const unsigned = await fetch("http://127.0.0.1:3000/api/payments/webhook", { method: "POST", headers: { "content-type": "application/json", "x-paystack-signature": "invalid" }, body: "{}" });
  if (unsigned.status !== 401) throw new Error("Unsigned webhook was accepted.");
  await sendEvent(references[1], 9999, 409);
  result = await client.query('SELECT status FROM "Order" WHERE id=$1', [orders[1]]);
  if (result.rows[0].status !== "PENDING") throw new Error("Incorrect payment amount was accepted.");
  await sendEvent(references[1], 10000);
  await sendEvent(references[1], 10000);
  result = await client.query('SELECT status FROM "Order" WHERE id=$1', [orders[1]]);
  if (result.rows[0].status !== "PAID") throw new Error("Valid payment was not recorded.");
  await sendEvent(references[0], 10000);
  result = await client.query('SELECT status FROM "Order" WHERE id=$1', [orders[0]]);
  if (result.rows[0].status !== "PAID_REVIEW") throw new Error("Late payment was not flagged for review.");
  console.log("Simulated payments reject mismatches, handle duplicates, and flag late payments.");
} finally {
  await client.query('DELETE FROM "OrderItem" WHERE "orderId" = ANY($1::text[])', [orders]);
  await client.query('DELETE FROM "Order" WHERE id = ANY($1::text[])', [orders]);
  await client.query('DELETE FROM "Product" WHERE id = ANY($1::text[])', [products]);
  await client.end();
}
