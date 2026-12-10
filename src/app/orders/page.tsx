import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { expirePendingOrders } from "@/lib/orders";
import { orderStatusLabel, reservationExpiresSoon } from "@/lib/order-display";
import { formatPrice, formatShopDate, shopLoginHref } from "@/lib/shop-format";
import { ShopItem, ShopLayout, ShopTitle, shopPanel, shopSecondary, shopTextLink } from "@/components/catalog/ShopLayout";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Orders", robots: { index: false, follow: false } };

export default async function MyOrders({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = (await auth())?.user;
  if (!user?.id) redirect(shopLoginHref("/orders"));
  const params = await searchParams;
  const page = /^\d{1,5}$/.test(params.page ?? "") ? Math.max(1, Number(params.page)) : 1;
  await expirePendingOrders();
  const orders = await db.order.findMany({
    where: { userId: user.id }, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 21, skip: (page - 1) * 20, include: { items: { include: { product: true } } },
  });
  return <ShopLayout>
    <ShopTitle title="My Orders" back="/" />
    <div className="space-y-4">
      {!orders.length && <div className={shopPanel + " text-center"}>
        <h2 className="font-display text-lg font-semibold">No orders on this page</h2>
        <Link href="/bridal#collection" className={shopSecondary + " mt-4"}>Continue Shopping</Link>
      </div>}
      {orders.slice(0, 20).map((order) => {
        const expiresAt = order.status === "PENDING" && order.paymentMethod === "mall" ? order.expiresAt : null;
        const nearExpiry = expiresAt && reservationExpiresSoon(expiresAt);
        return <article key={order.id} className={shopPanel}>
          {nearExpiry && <p className="mb-3 rounded-lg bg-[#f8eed5] p-3 text-sm font-semibold">Reservation expires soon</p>}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="break-all font-display text-base font-semibold">Order {order.id}</h2>
            <span className="rounded-full bg-[#f1edf6] px-3 py-1 text-xs font-semibold">{orderStatusLabel(order.status, order.paymentMethod)}</span>
          </div>
          <ul className="my-3 divide-y divide-[#e8d8b8]">{order.items.map((item) => <li key={item.id}>
            <ShopItem item={{ name: item.product.name, imageUrl: item.product.imageUrl, sizeLabel: item.sizeLabel, quantity: item.quantity, amount: item.unitPrice * item.quantity }} />
          </li>)}</ul>
          <div className="flex justify-between border-t border-[#e8d8b8] pt-3 text-sm font-semibold"><span>Total</span><span>{formatPrice(order.total)}</span></div>
          <p className="mt-3 text-xs text-navy/70">Placed {formatShopDate(order.createdAt, true)}</p>
          {expiresAt && <p className="mt-1 text-xs text-navy/70">Reserved until {formatShopDate(expiresAt, true)} (Lagos time)</p>}
          {order.guestToken && <Link href={"/orders/" + order.guestToken} className={shopTextLink + " mt-3 inline-block text-sm"}>{expiresAt ? "View Reservation" : "View Order"}</Link>}
        </article>;
      })}
      {(page > 1 || orders.length > 20) && <nav className="flex justify-between" aria-label="Order pages">
        {page > 1 && <Link className={shopSecondary} href={"/orders?page=" + (page - 1)}>Previous</Link>}
        {orders.length > 20 && <Link className={shopSecondary + " ml-auto"} href={"/orders?page=" + (page + 1)}>Next</Link>}
      </nav>}
    </div>
  </ShopLayout>;
}
