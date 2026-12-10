import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatPrice, shopLoginHref } from "@/lib/shop-format";
import { ShopLayout, ShopTitle, shopPanel, shopPrimary, shopSecondary, shopTextLink } from "@/components/catalog/ShopLayout";
import { addToCart } from "@/app/cart/actions";
import { updateWishlist } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Wishlist", robots: { index: false, follow: false } };

export default async function WishlistPage() {
  const user = (await auth())?.user;
  if (!user?.id) redirect(shopLoginHref("/wishlist"));
  const items = await db.wishlistItem.findMany({
    where: { userId: user.id, product: { published: true } },
    include: { product: true }, orderBy: { createdAt: "desc" },
  });
  return <ShopLayout wide>
    <ShopTitle title="Wishlist" back="/" />
    {!items.length ? <section className={shopPanel + " mx-auto w-full max-w-lg py-12 text-center"}>
      <h2 className="font-display text-xl font-semibold">No saved items yet</h2>
      <Link href="/bridal#collection" className={shopSecondary + " mt-5"}>Continue Shopping</Link>
    </section> : <>
      <p className="mb-3 text-sm text-navy/70">{items.length} saved {items.length === 1 ? "item" : "items"}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map(({ product }) => {
          const store = product.category?.split(":")[0];
          const href = store && ["bridal", "girl", "decor"].includes(store)
            ? "/" + store + "/products/" + encodeURIComponent(product.slug) : null;
          return <article key={product.id} className={shopPanel + " flex items-start gap-4"}>
            <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-cream">
              {product.imageUrl && <Image alt="" src={product.imageUrl} fill sizes="80px" unoptimized className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display font-semibold">{href ? <Link href={href}>{product.name}</Link> : product.name}</h2>
              {product.sizeLabel && <p className="mt-1 text-xs text-navy/70">Size {product.sizeLabel}</p>}
              <p className="mt-1 text-sm font-semibold">{formatPrice(product.price)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {product.stock === 0 ? <p className="text-xs text-navy/75">Out of stock</p>
                  : <form action={addToCart}><input type="hidden" name="productId" value={product.id} />
                    <button className={shopPrimary + " min-h-9 px-3 py-1.5 text-xs"}>Add to Cart</button></form>}
                <form action={updateWishlist}>
                  <input type="hidden" name="productId" value={product.id} />
                  <input type="hidden" name="returnTo" value="/wishlist" />
                  <button className={shopTextLink + " min-h-9 text-xs"} name="operation" value="remove">Remove</button>
                </form>
              </div>
            </div>
          </article>;
        })}
      </div>
    </>}
  </ShopLayout>;
}
