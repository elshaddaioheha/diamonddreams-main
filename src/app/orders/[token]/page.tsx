import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice, formatShopDate } from "@/lib/shop-format";
import { MALL_ADDRESS, expirePendingOrders } from "@/lib/orders";
import { orderStatusLabel } from "@/lib/order-display";
import { ShopActions, ShopItem, ShopLayout, ShopTitle, shopPanel, shopPrimary, shopSecondary, shopTextLink } from "@/components/catalog/ShopLayout";
import { cancelReservation, checkPayment, resumePayment } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Order details", robots: { index: false, follow: false }, referrer: "no-referrer" as const,
};

export default async function OrderPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ payment?: string }> }) {
  const [{ token }, { payment }] = await Promise.all([params, searchParams]);
  if (!/^[a-f0-9]{64}$/.test(token)) notFound();
  await expirePendingOrders();
  const order = await db.order.findUnique({ where: { guestToken: token }, include: { items: { include: { product: true } } } });
  if (!order) notFound();

  const paid = order.status === "PAID" || order.status === "FULFILLED";
  const reserved = order.paymentMethod === "mall" && order.status === "PENDING";
  const pendingOnline = order.status === "PENDING" && !!order.paystackRef;
  const banner = pendingOnline && (payment === "unavailable" || payment === "failed" || payment === "pending");
  const status = orderStatusLabel(order.status, order.paymentMethod);
  return <ShopLayout>
    <ShopTitle title={reserved ? "Reservation" : paid || pendingOnline ? "Payment" : "Order Details"} back="/" />
    {(reserved || paid) && <section className="mb-6 text-center">
      <div className="mx-auto mb-3 grid size-[50px] place-items-center rounded-full bg-navy">
        <Image src={reserved ? "/shop/reservation.svg" : "/shop/payment-success.svg"} alt="" width={reserved ? 26 : 30} height={reserved ? 26 : 30} unoptimized />
      </div>
      <h2 className="font-display text-2xl font-semibold">{reserved ? "Reservation Confirmed!" : "Payment successful"}</h2>
      <p className="mt-2 text-sm text-navy/70">{reserved ? "Your selected items have been successfully reserved." : "Your order has been confirmed."}</p>
    </section>}
    {pendingOnline && !banner && <p role="status" className="mb-5 text-center text-sm text-navy/75">
      {order.paymentMethod === "bank_transfer" ? "Waiting for transfer confirmation" : "Waiting for payment confirmation"}
    </p>}
    {banner && <p role="status" className="mb-4 rounded-xl bg-amber-50 p-4 text-sm">
      {payment === "pending" ? "We’re waiting for Paystack to confirm your payment. Check the status if you’ve already paid."
        : payment === "failed" ? "Paystack reports that payment did not complete. You can return to checkout while your items are held."
          : "Paystack is temporarily unavailable. Check your payment status or try again."}
    </p>}
    {order.status === "PAID_REVIEW" && <p role="status" className="mb-4 rounded-xl bg-amber-50 p-4 text-sm">
      Your payment arrived after the stock hold ended. Please contact the store to arrange fulfilment.
    </p>}
    <section className={shopPanel}>
      <div className="mb-4 text-center">
        <p className="text-xs text-navy/70">{reserved ? "Reservation number" : "Order number"}</p>
        <p className="my-1 break-all font-display text-lg font-semibold">{order.id}</p>
        <p className="inline-block rounded-full bg-[#f1edf6] px-4 py-1 text-xs font-semibold">{status}</p>
      </div>
      <ul className="divide-y divide-[#e8d8b8]">{order.items.map((item) => <li key={item.id}><ShopItem item={{
        name: item.product.name, imageUrl: item.product.imageUrl, sizeLabel: item.sizeLabel,
        quantity: item.quantity, amount: item.unitPrice * item.quantity,
        weddingDate: item.weddingDate ? formatShopDate(item.weddingDate) : null,
      }} /></li>)}</ul>
      <dl className="mt-2 space-y-2 border-t border-[#e8d8b8] pt-3 text-sm">
        {order.deliveryFee > 0 && <div className="flex justify-between gap-4"><dt>Delivery</dt><dd>{formatPrice(order.deliveryFee)}</dd></div>}
        <div className="flex justify-between gap-4 font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
      </dl>
    </section>
    {order.status === "PENDING" && order.expiresAt && <p className="mt-6 rounded-xl bg-[#f8eed5] p-3 text-center text-sm font-semibold">
      {reserved ? "Reserved until " : "Items held until "}{formatShopDate(order.expiresAt, true)} (Lagos time)
    </p>}
    {order.deliveryMethod === "pickup" && <p className="mt-5 text-center text-sm leading-6">
      {MALL_ADDRESS}{reserved ? ". Present this reservation when you arrive to pay and collect your items." : ""}
    </p>}
    {pendingOnline && <div className="mt-6 flex flex-wrap justify-center gap-3">
      <form action={checkPayment.bind(null, token)}><button className={shopPrimary}>{order.paymentMethod === "bank_transfer" ? "I’ve paid · Check status" : "Check payment status"}</button></form>
      <form action={resumePayment.bind(null, token)}><button className={shopSecondary}>Return to Paystack</button></form>
    </div>}
    {reserved && <details className="mt-4 text-center text-sm">
      <summary className={shopTextLink + " cursor-pointer"}>Cancel reservation</summary>
      <form action={cancelReservation.bind(null, token)} className="mt-3 space-y-2">
        <p>Cancelling releases the items back to the shop.</p><button className={shopSecondary}>Confirm cancellation</button>
      </form>
    </details>}
    {!order.userId && <p className="mt-5 text-center text-xs text-navy/70">Save this private link to view your order later.</p>}
    <ShopActions>
      {order.userId && <Link href="/orders" className={shopPrimary}>View My Orders</Link>}
      <Link href="/bridal#collection" className={order.userId ? shopSecondary : shopPrimary}>Continue Shopping</Link>
    </ShopActions>
  </ShopLayout>;
}
