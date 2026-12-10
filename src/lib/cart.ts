import "server-only";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "@/lib/db";
import { expirePendingOrders } from "@/lib/orders";
import { dateFromInput } from "@/lib/shop-format";

const COOKIE = "dd_cart";
const REVISION_COOKIE = "dd_cart_revision";
export const MAX_CART_ITEMS = 25;
export const MAX_QUANTITY = 20;
export type CartLine = { productId: string; quantity: number; weddingDate?: string };

export async function readCartRevision() {
  return (await cookies()).get(REVISION_COOKIE)?.value ?? "";
}

export async function readCart(): Promise<CartLine[]> {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value || value.length > 3800) return [];
  try {
    const input: unknown = JSON.parse(value);
    if (!Array.isArray(input)) return [];
    const seen = new Set<string>();
    return input.filter((item): item is CartLine => {
      if (!item || typeof item.productId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(item.productId) || seen.has(item.productId) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) return false;
      seen.add(item.productId);
      return true;
    }).slice(0, MAX_CART_ITEMS).map(({ productId, quantity, weddingDate }) => ({
      productId, quantity,
      ...(typeof weddingDate === "string" && dateFromInput(weddingDate) ? { weddingDate } : {}),
    }));
  } catch { return []; }
}

export async function writeCart(lines: CartLine[]) {
  const hostname = (await headers()).get("host")?.split(":")[0].toLowerCase();
  const domain = hostname === "diamonddreamsgroup.com" || hostname?.endsWith(".diamonddreamsgroup.com") ? ".diamonddreamsgroup.com" : undefined;
  const options = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30, ...(domain ? { domain } : {}) };
  const jar = await cookies();
  jar.set(COOKIE, JSON.stringify(lines), options);
  jar.set(REVISION_COOKIE, randomUUID(), options);
}

export async function getCart() {
  await expirePendingOrders();
  const lines = await readCart();
  const products = await db.product.findMany({ where: { id: { in: lines.map((line) => line.productId) }, published: true } });
  return lines.map((line) => ({ ...line, product: products.find((product) => product.id === line.productId) ?? null }));
}
