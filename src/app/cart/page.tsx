import Link from "next/link";
import Image from "next/image";
import { getCart } from "@/lib/cart";
import { formatPrice, lagosDate } from "@/lib/shop-format";
import { ShopActions, ShopLayout, ShopTitle, Totals, shopPanel, shopPrimary, shopTextLink } from "@/components/catalog/ShopLayout";
import { updateCart } from "./actions";
import CartQuantity from "./quantity";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your cart" };

const errors: Record<string, string> = {
  unavailable: "That product is no longer available.",
  quantity: "The requested quantity is unavailable or the cart limit has been reached.",
  date: "Check the wedding date. Remove the item and add it again to choose a new date.",
};

export default async function CartPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const cart = await getCart();
  const today = lagosDate();
  const blocked = cart.some(({ product, quantity, weddingDate }) =>
    !product || (product.stock !== null && quantity > product.stock) || (!!weddingDate && weddingDate < today));
  const subtotal = cart.reduce((sum, line) => sum + (line.product?.price ?? 0) * line.quantity, 0);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);

  return <ShopLayout wide>
    <ShopTitle title="Cart" back="/bridal#collection" />
    {error && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm">{errors[error] ?? errors.quantity}</p>}
    {!cart.length ? <section className={shopPanel + " mx-auto w-full max-w-lg py-12 text-center"}>
      <h2 className="font-display text-xl font-semibold">Your cart is empty</h2>
      <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-3 text-sm">
        <Link href="/bridal#collection" className={shopTextLink}>Bridal</Link>
        <Link href="/girl#collection" className={shopTextLink}>Diamond Girl</Link>
        <Link href="/decor#collection" className={shopTextLink}>Decor Items</Link>
      </div>
    </section> : <>
      <p className="mb-3 text-sm text-navy/70">{count} {count === 1 ? "item" : "items"}</p>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-label="Cart items" className="space-y-3">
          {cart.map(({ productId, product, quantity, weddingDate }) => <article key={productId} className={shopPanel + " flex gap-3 sm:gap-5"}>
            <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-cream sm:h-28 sm:w-24">
              {product?.imageUrl && <Image src={product.imageUrl} alt="" fill unoptimized sizes="96px" className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="break-words font-display font-semibold">{product?.name ?? "Product no longer available"}</h2>
              {product?.sizeLabel && <p className="text-xs text-navy/70">Size {product.sizeLabel}</p>}
              {product && <p className="mt-1 text-sm font-semibold">{formatPrice(product.price)}</p>}
              {weddingDate && <p className="mt-1 text-xs text-navy/70">Wedding date {weddingDate}</p>}
              {(!product || (product.stock !== null && quantity > product.stock)) &&
                <p className="mt-1 text-xs text-red-800">Update or remove this item to continue.</p>}
              {weddingDate && weddingDate < today && <p className="mt-1 text-xs text-red-800">Choose a new wedding date for this item.</p>}
              <form action={updateCart} className="mt-2">
                <input type="hidden" name="productId" value={productId} />
                <CartQuantity quantity={quantity} title={product?.name ?? "item"} />
              </form>
            </div>
          </article>)}
        </section>
        <Totals title="Order Summary" subtotal={subtotal} delivery={null} totalLabel="Total" />
      </div>
      <ShopActions>{blocked
        ? <p role="status" className="text-sm text-red-800">Update unavailable items to continue.</p>
        : <Link href="/checkout" className={shopPrimary}>Checkout</Link>}
      </ShopActions>
    </>}
  </ShopLayout>;
}
