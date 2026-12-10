import { createHash, randomBytes } from "node:crypto";
import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getCart, readCartRevision } from "@/lib/cart";
import { DELIVERY_FEE, MALL_ADDRESS } from "@/lib/orders";
import { formatShopDate, dateFromInput, lagosDate, shopLoginHref } from "@/lib/shop-format";
import { ShopLayout, ShopTitle, shopPanel, shopPrimary } from "@/components/catalog/ShopLayout";
import CheckoutForm from "@/components/catalog/CheckoutForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error }, cart, session, revision] = await Promise.all([searchParams, getCart(), auth(), readCartRevision()]);
  const today = lagosDate();
  const items = cart.flatMap(({ product, quantity, weddingDate }) =>
    product && (product.stock === null || product.stock >= quantity) && (!weddingDate || weddingDate >= today)
      ? [{ name: product.name, imageUrl: product.imageUrl, sizeLabel: product.sizeLabel, quantity,
          amount: product.price * quantity, weddingDate: weddingDate ? formatShopDate(dateFromInput(weddingDate)!) : null }]
      : []);
  if (!items.length || items.length !== cart.length) {
    return <ShopLayout><ShopTitle title="Checkout" back="/cart" />
      <div className={shopPanel + " text-center"}><p>Your cart is empty or needs an update.</p>
        <Link href="/cart" className={shopPrimary + " mt-5"}>Return to cart</Link>
      </div>
    </ShopLayout>;
  }
  const cartKey = createHash("sha256").update(JSON.stringify([revision, session?.user?.id, cart.map(({ productId, quantity, weddingDate }) => [productId, quantity, weddingDate])])).digest("hex");
  const contact = session?.user?.id ? await db.user.findUnique({
    where: { id: session.user.id }, select: { phone: true },
  }) : null;
  return <CheckoutForm
    items={items}
    token={randomBytes(32).toString("hex")}
    cartKey={cartKey}
    mallAddress={MALL_ADDRESS}
    deliveryFee={DELIVERY_FEE}
    name={session?.user?.name ?? ""}
    email={session?.user?.email ?? ""}
    phone={contact?.phone ?? ""}
    loginHref={session?.user ? null : shopLoginHref("/checkout")}
    error={error}
  />;
}
