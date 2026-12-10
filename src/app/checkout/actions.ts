"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { readCart, writeCart } from "@/lib/cart";
import { DELIVERY_FEE, ONLINE_HOLD_MS, RESERVATION_MS, expirePendingOrders } from "@/lib/orders";
import { initializeShopPayment } from "@/lib/shop-payment";
import { dateFromInput, lagosDate } from "@/lib/shop-format";

export async function placeOrder(form: FormData) {
  const token = String(form.get("token") ?? "");
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const phone = String(form.get("phone") ?? "").trim();
  const delivery = String(form.get("delivery") ?? "");
  const address = String(form.get("address") ?? "").trim();
  const payment = String(form.get("payment") ?? "");
  const quotedTotal = Number(form.get("quotedTotal"));
  if (!/^[a-f0-9]{64}$/.test(token) || name.length < 2 || name.length > 120 ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      phone.length < 7 || phone.length > 40 || !["delivery", "pickup"].includes(delivery) ||
      (delivery === "delivery" && (address.length < 10 || address.length > 500)) ||
      !["online", "card", "bank_transfer", "mall"].includes(payment) ||
      (payment === "mall" && delivery !== "pickup")) redirect("/checkout?error=details");

  const orderPath = "/orders/" + token;
  const existing = await db.order.findUnique({ where: { guestToken: token }, select: { id: true } });
  if (existing) redirect(orderPath);

  const lines = await readCart();
  if (!lines.length) redirect("/cart");
  await expirePendingOrders();
  const session = await auth();
  const isMall = payment === "mall";
  const reference = isMall ? null : "dd-order-" + randomBytes(16).toString("hex");
  const today = lagosDate();
  try {
    await db.$transaction(async (tx) => {
      const items = [];
      let subtotal = 0;
      // Acquire inventory locks in the same order for checkouts with overlapping items.
      for (const line of lines.sort((a, b) => a.productId.localeCompare(b.productId))) {
        const product = await tx.product.findFirst({ where: { id: line.productId, published: true } });
        if (!product) throw new Error("UNAVAILABLE");
        if (line.weddingDate && line.weddingDate < today) throw new Error("DATE_PASSED");
        if (product.stock !== null) {
          const held = await tx.product.updateMany({
            where: { id: product.id, published: true, stock: { gte: line.quantity } },
            data: { stock: { decrement: line.quantity } },
          });
          if (!held.count) throw new Error("UNAVAILABLE");
        }
        subtotal += product.price * line.quantity;
        items.push({
          productId: product.id, quantity: line.quantity, unitPrice: product.price,
          sizeLabel: product.sizeLabel, weddingDate: line.weddingDate ? dateFromInput(line.weddingDate) : null,
        });
      }
      const deliveryFee = delivery === "delivery" ? DELIVERY_FEE : 0;
      const total = subtotal + deliveryFee;
      if (!Number.isSafeInteger(total) || total > 2147483647 || (!isMall && total < 1)) throw new Error("UNAVAILABLE");
      if (total !== quotedTotal) throw new Error("PRICE_CHANGED");
      await tx.order.create({
        data: {
          userId: session?.user?.id, guestToken: token,
          customerName: name, customerEmail: email, customerPhone: phone,
          deliveryMethod: delivery, deliveryAddress: delivery === "delivery" ? address : null,
          deliveryFee, paymentMethod: payment, paystackRef: reference, total,
          expiresAt: new Date(Date.now() + (isMall ? RESERVATION_MS : ONLINE_HOLD_MS)),
          items: { create: items },
        },
      });
    });
  } catch (error) {
    const duplicate = await db.order.findUnique({ where: { guestToken: token }, select: { id: true } });
    if (duplicate) redirect(orderPath);
    if (error instanceof Error) {
      if (error.message === "PRICE_CHANGED") redirect("/checkout?error=price");
      if (error.message === "DATE_PASSED") redirect("/cart?error=date");
      if (error.message === "UNAVAILABLE") redirect("/checkout?error=stock");
    }
    console.error("Could not create storefront order", error);
    redirect("/checkout?error=unavailable");
  }

  await writeCart([]);
  if (isMall) redirect(orderPath);
  const url = await initializeShopPayment(token);
  redirect(url ?? orderPath + "?payment=unavailable");
}
