import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatPrice, formatShopDate } from "@/lib/shop-format";
import { expirePendingOrders } from "@/lib/orders";
import { orderStatusLabel } from "@/lib/order-display";
import { updateOrder } from "./actions";

export const dynamic = "force-dynamic";
const primary = "rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white";
const paymentLabels: Record<string, string> = {
  mall: "Pay at Mall", online: "Online payment", card: "Card payment", bank_transfer: "Bank transfer",
};

export default async function AdminOrdersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=%2Fadmin%2Forders");
  if (session.user.role !== "ADMIN") return <main className="min-h-screen px-6 pt-36 text-center"><h1>Access denied</h1></main>;
  await expirePendingOrders();
  const orders = await db.order.findMany({
    where: { guestToken: { not: null } }, include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" }, take: 100,
  });
  return <main className="min-h-screen bg-cream px-5 pb-24 pt-32 text-navy">
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap gap-6">
        <Link href="/admin/catalog" className="text-sm underline">Manage catalog</Link>
        <Link href="/admin/bookings" className="text-sm underline">Booking requests</Link>
      </div>
      <h1 className="mt-6 font-display text-4xl font-semibold">Orders and reservations</h1>
      <p className="mt-3 text-sm text-navy/75">The most recent 100 orders are shown.</p>
      <div className="mt-8 space-y-4">
        {orders.length === 0 && <p>No orders yet.</p>}
        {orders.map((order) => <article key={order.id} className="rounded-2xl border border-gold/25 bg-white p-6">
          <div className="flex flex-wrap justify-between gap-3">
            <h2 className="break-all font-semibold">{order.id}</h2>
            <span className="text-sm font-semibold">{orderStatusLabel(order.status, order.paymentMethod)}</span>
          </div>
          <p className="mt-3 text-sm">{[order.customerName, order.customerEmail, order.customerPhone].filter(Boolean).join(" · ")}</p>
          <p className="mt-2 text-sm">{order.deliveryMethod === "pickup" ? "Mall pickup" : "Delivery · " + (order.deliveryAddress ?? "")}</p>
          {order.paymentMethod && <p className="mt-1 text-sm">{paymentLabels[order.paymentMethod]}</p>}
          <ul className="mt-4 space-y-2 text-sm">{order.items.map((item) => <li key={item.id}>
            <p>{item.product.name}{item.sizeLabel && " · Size " + item.sizeLabel} · Qty {item.quantity} · {formatPrice(item.unitPrice * item.quantity)}</p>
            {item.weddingDate && <p className="text-xs text-navy/70">Wedding date {formatShopDate(item.weddingDate)}</p>}
          </li>)}</ul>
          <p className="mt-4 font-semibold">Total {formatPrice(order.total)}</p>
          {order.expiresAt && order.status === "PENDING" && <p className="mt-2 text-sm text-navy/70">Hold expires {formatShopDate(order.expiresAt, true)} (Lagos time).</p>}
          {order.status === "PAID_REVIEW" && <p className="mt-3 text-sm text-red-800">Payment arrived after the hold ended. Check stock and arrange fulfilment manually.</p>}
          <form action={updateOrder} className="mt-4 flex flex-wrap gap-3">
            <input type="hidden" name="id" value={order.id} />
            {order.status === "PENDING" && order.paymentMethod === "mall" && <>
              <button name="operation" value="paid" className={primary}>Mark paid at mall</button>
              <button name="operation" value="cancel" className="rounded-full border border-navy px-4 py-2 text-sm">Cancel reservation</button>
            </>}
            {order.status === "PAID" && <button name="operation" value="fulfill" className={primary}>Mark fulfilled</button>}
          </form>
        </article>)}
      </div>
    </div>
  </main>;
}
