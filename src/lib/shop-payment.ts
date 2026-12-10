import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { finalizeOrderPayment } from "@/lib/orders";

export const onlineMethods = ["online", "card", "bank_transfer"];
export const isShopReference = (reference: string) => /^dd(?:_order_|-order-)[a-f0-9]{32}$/.test(reference);

function callbackProof(reference: string, key: string) {
  return createHmac("sha256", key).update("storefront-return:" + reference).digest("hex");
}

export function hasCallbackProof(reference: string, proof: string) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  return !!key && /^[a-f0-9]{64}$/.test(proof) &&
    timingSafeEqual(Buffer.from(proof, "hex"), Buffer.from(callbackProof(reference, key), "hex"));
}

function hostedUrl(value: unknown) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.origin === "https://checkout.paystack.com" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export async function initializeShopPayment(token: string) {
  const order = await db.order.findUnique({ where: { guestToken: token } });
  if (!order?.customerEmail || !order.paystackRef || !order.paymentMethod ||
      !onlineMethods.includes(order.paymentMethod) || order.status !== "PENDING" ||
      !order.expiresAt || order.expiresAt <= new Date()) return null;
  const cachedUrl = hostedUrl(order.paystackCheckoutUrl);
  if (cachedUrl) return cachedUrl;
  const key = process.env.PAYSTACK_SECRET_KEY;
  const base = process.env.NEXTAUTH_URL ?? process.env.AUTH_URL;
  if (!base || !key) return null;

  try {
    const callback = new URL("/api/shop/verify", base);
    if (callback.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(callback.hostname)) return null;
    callback.searchParams.set("return", callbackProof(order.paystackRef, key));
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: order.customerEmail, amount: order.total, currency: "NGN", reference: order.paystackRef,
        callback_url: callback.toString(), metadata: { kind: "shop" },
        ...(order.paymentMethod === "online" ? {} : { channels: [order.paymentMethod] }),
      }),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    const url = response.ok && result.status ? hostedUrl(result.data?.authorization_url) : null;
    if (url) {
      const updated = await db.order.updateMany({
        where: { id: order.id, status: "PENDING", expiresAt: { gt: new Date() }, paystackCheckoutUrl: null },
        data: { paystackCheckoutUrl: url },
      });
      if (updated.count) return url;
    }
  } catch {
    console.error("Could not initialize storefront payment");
  }
  const current = await db.order.findUnique({ where: { id: order.id } });
  return current?.status === "PENDING" && current.expiresAt && current.expiresAt > new Date()
    ? hostedUrl(current.paystackCheckoutUrl) : null;
}

export async function verifyShopPayment(reference: string) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !isShopReference(reference)) return "unavailable";
  try {
    const res = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
      headers: { Authorization: "Bearer " + key }, cache: "no-store", signal: AbortSignal.timeout(12000),
    });
    const result = await res.json();
    const data = result.data;
    if (!res.ok || !result.status || data?.reference !== reference) return "pending";
    if (data.status === "success") {
      return await finalizeOrderPayment(reference, data.amount, data.currency) ? "verified" : "unavailable";
    }
    if (["failed", "abandoned", "reversed"].includes(data.status)) return "failed";
    return "pending";
  } catch {
    console.error("Could not verify storefront payment");
    return "unavailable";
  }
}
