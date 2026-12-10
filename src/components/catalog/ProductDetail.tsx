import Image from "next/image";
import Link from "next/link";
import { Heart, Search, ShoppingCart } from "lucide-react";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { categoryLabel, storeCategory, type Storefront } from "@/lib/catalog";
import { addToCart } from "@/app/cart/actions";
import { updateWishlist } from "@/app/wishlist/actions";
import { expirePendingOrders } from "@/lib/orders";
import { formatPrice, lagosDate, shopLoginHref } from "@/lib/shop-format";
import { ShopLayout, ShopTitle, shopInput, shopPrimary, shopTextLink } from "./ShopLayout";

export default async function ProductDetail({ store, slug }: { store: Storefront; slug: string }) {
  await expirePendingOrders();
  const [product, session] = await Promise.all([
    db.product.findFirst({ where: { slug, published: true, ...storeCategory(store) } }), auth(),
  ]);
  if (!product) notFound();
  const path = "/" + store + "/products/" + encodeURIComponent(slug);
  const userId = session?.user?.id;
  const saved = userId ? await db.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId: product.id } }, select: { productId: true },
  }) : null;
  const wishlistButton = "grid size-11 shrink-0 place-items-center rounded-lg border border-gold/55 bg-white focus-visible:outline-2 focus-visible:outline-navy";

  return <ShopLayout wide>
    <div className="relative">
      <ShopTitle title="Product" back={"/" + store + "#collection"} />
      <div className="absolute right-0 top-0 flex min-h-20 items-center gap-1 sm:min-h-24">
        <Link href={"/" + store + "#collection-search"} className="grid size-9 place-items-center rounded-lg bg-white/90 text-[#86671e]" aria-label="Search collection"><Search size={20} /></Link>
        <Link href="/cart" className="grid size-9 place-items-center rounded-lg bg-white/90 text-[#86671e]" aria-label="View cart"><ShoppingCart size={20} /></Link>
      </div>
    </div>
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start md:gap-10">
      <div className="relative aspect-[5/6] overflow-hidden rounded-2xl bg-cream">
        {product.imageUrl && <Image src={product.imageUrl} alt={product.name} fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />}
        {!product.imageUrl && <p className="grid h-full place-items-center text-sm text-navy/70">Image coming soon</p>}
      </div>
      <div className="flex flex-col gap-4 md:py-5">
        <div>
          <p className="text-xs font-medium text-navy/70">{categoryLabel(product.category)}</p>
          <h2 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">{product.name}</h2>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3 font-semibold">
            <p>{formatPrice(product.price)}</p>
            {product.sizeLabel && <p className="text-sm">Size {product.sizeLabel}</p>}
            {store === "bridal" && <Link href={"/bridal/size-guide?product=" + encodeURIComponent(product.slug)} className={shopTextLink + " text-sm"}>Size Guide</Link>}
          </div>
        </div>
        <p className="whitespace-pre-line text-sm leading-6">{product.description}</p>
        <form action={addToCart} id="purchase-product" className="space-y-3">
          <input type="hidden" name="productId" value={product.id} />
          {store === "bridal" && product.stock !== 0 && <div>
            <label className="block text-sm font-semibold">Wedding date <span className="font-normal">(optional)</span>
              <input name="weddingDate" type="date" min={lagosDate()} className={shopInput} />
            </label>
            <p className="mt-2 text-xs leading-5 text-navy/75">Share your wedding date so our team can check availability.</p>
          </div>}
        </form>
        <div className="flex items-center gap-3">
          {userId ? <form action={updateWishlist}>
            <input type="hidden" name="productId" value={product.id} />
            <input type="hidden" name="returnTo" value={path} />
            <button name="operation" value={saved ? "remove" : "save"} className={wishlistButton} aria-pressed={!!saved}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}><Heart fill={saved ? "currentColor" : "none"} size={21} /></button>
          </form> : <Link href={shopLoginHref(path)} className={wishlistButton} aria-label="Sign in to save to wishlist"><Heart size={21} /></Link>}
          {product.stock === 0 ? <p className="text-sm font-semibold">Out of stock</p>
            : <button className={shopPrimary + " flex-1"} type="submit" form="purchase-product">Add to Cart</button>}
        </div>
      </div>
    </div>
  </ShopLayout>;
}
