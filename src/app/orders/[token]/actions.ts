"use server";

import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { cancelMallReservation, expirePendingOrders } from "@/lib/orders";
import { initializeShopPayment, verifyShopPayment } from "@/lib/shop-payment";

async function getOrder(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) notFound();
  const order = await db.order.findUnique({ where: { guestToken: token } });
  if (!order) notFound();
  return order;
}

export async function resumePayment(token: string) {
  await getOrder(token);
  await expirePendingOrders();
  const url = await initializeShopPayment(token);
  redirect(url ?? "/orders/" + token + "?payment=unavailable");
}

export async function checkPayment(token: string) {
  const order = await getOrder(token);
  const result = order.paystackRef ? await verifyShopPayment(order.paystackRef) : "pending";
  redirect("/orders/" + token + (result === "verified" ? "" : "?payment=" + result));
}

export async function cancelReservation(token: string) {
  const order = await getOrder(token);
  await expirePendingOrders();
  await cancelMallReservation(order.id);
  redirect("/orders/" + token);
}
