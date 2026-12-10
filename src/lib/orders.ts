import "server-only";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export const DELIVERY_FEE = 200000; // ₦2,000 in kobo
export const MALL_ADDRESS = "Diamonddreams Mall, Sparkling Junction, Jos, 930103, Plateau State";
export const RESERVATION_MS = 5 * 24 * 60 * 60 * 1000;
export const ONLINE_HOLD_MS = 45 * 60 * 1000;

async function releaseStock(tx: Prisma.TransactionClient, orderId: string) {
  const items = await tx.orderItem.findMany({ where: { orderId }, orderBy: { productId: "asc" } });
  for (const item of items) {
    await tx.product.updateMany({
      where: { id: item.productId, stock: { not: null } },
      data: { stock: { increment: item.quantity } },
    });
  }
}

export async function cancelMallReservation(id: string) {
  return db.$transaction(async (tx) => {
    const cancelled = await tx.order.updateMany({
      where: { id, status: "PENDING", paymentMethod: "mall", expiresAt: { gt: new Date() } },
      data: { status: "CANCELLED" },
    });
    if (cancelled.count) await releaseStock(tx, id);
    return cancelled.count > 0;
  });
}

// Expire holds lazily before availability is queried. The guarded status update
// ensures concurrent requests release each order's stock only once.
export async function expirePendingOrders() {
  const expired = await db.order.findMany({ where: { status: "PENDING", expiresAt: { lte: new Date() } }, select: { id: true } });
  for (const { id } of expired) {
    await db.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({ where: { id, status: "PENDING", expiresAt: { lte: new Date() } }, data: { status: "EXPIRED" } });
      if (!updated.count) return;
      await releaseStock(tx, id);
    });
  }
}

// The caller must verify Paystack's signature or verify the transaction with
// Paystack before passing the server-reported amount and currency here.
export async function finalizeOrderPayment(reference: string, amount: number, currency: string) {
  await expirePendingOrders();
  const order = await db.order.findUnique({ where: { paystackRef: reference } });
  if (!order?.paymentMethod || !["online", "card", "bank_transfer"].includes(order.paymentMethod) ||
      currency !== "NGN" || amount !== order.total) return false;
  if (order.status === "PAID" || order.status === "PAID_REVIEW" || order.status === "FULFILLED") return true;
  if (order.status === "PENDING") {
    const updated = await db.order.updateMany({ where: { id: order.id, status: "PENDING", expiresAt: { gt: new Date() } }, data: { status: "PAID" } });
    if (updated.count) return true;
    await expirePendingOrders();
  }
  // A verified payment arriving after a hold expired needs manual fulfilment.
  const review = await db.order.updateMany({ where: { id: order.id, status: { in: ["EXPIRED", "CANCELLED"] } }, data: { status: "PAID_REVIEW" } });
  if (review.count) return true;
  const current = await db.order.findUnique({ where: { id: order.id }, select: { status: true } });
  return current?.status === "PAID" || current?.status === "PAID_REVIEW" || current?.status === "FULFILLED";
}
