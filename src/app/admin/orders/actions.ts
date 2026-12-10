"use server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { cancelMallReservation, expirePendingOrders } from "@/lib/orders";

export async function updateOrder(form: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Access denied.");
  const id = String(form.get("id") ?? "");
  const operation = String(form.get("operation") ?? "");
  await expirePendingOrders();
  if (operation === "paid") {
    await db.order.updateMany({ where: { id, status: "PENDING", paymentMethod: "mall", expiresAt: { gt: new Date() } }, data: { status: "PAID" } });
  } else if (operation === "fulfill") {
    await db.order.updateMany({ where: { id, status: "PAID" }, data: { status: "FULFILLED" } });
  } else if (operation === "cancel") {
    await cancelMallReservation(id);
  }
  revalidatePath("/admin/orders");
}
