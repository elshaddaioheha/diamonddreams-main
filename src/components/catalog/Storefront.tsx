import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { categoryLabel, formatPrice, getProducts, stores, type Storefront as Store } from "@/lib/catalog";
import { shopInput, shopPrimary, shopTextLink } from "./ShopLayout";

export default async function Storefront({ store, category, query }: { store: Store; category?: string; query?: string }) {
  const info = stores[store];
  let products: Awaited<ReturnType<typeof getProducts>> = [];
  let unavailable = false;
  try {
    products = await getProducts(store);
  } catch (error) {
    console.error("Unable to load catalog", error);
    unavailable = true;
  }
  const categories = [...new Set(products.flatMap(({ category }) => category?.includes(":") ? [category] : []))].sort();
  const selected = category && categories.includes(category) ? category : undefined;
  const search = typeof query === "string" ? query.trim().slice(0, 100) : "";
  const keywords = search.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = products.filter((product) => {
    if (selected && product.category !== selected) return false;
    const text = [product.name, product.description, categoryLabel(product.category), product.sizeLabel].join(" ").toLowerCase();
    return keywords.every((keyword) => text.includes(keyword));
  });

  function categoryHref(next?: string) {
    const params = new URLSearchParams();
    if (next) params.set("category", next);
    if (search) params.set("q", search);
    return "/" + store + (params.size ? "?" + params : "") + "#collection";
  }

  return <section id="collection" className="dd-shop-pattern scroll-mt-24 px-5 py-12 text-navy sm:px-8 lg:px-12">
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="font-display text-3xl font-semibold sm:text-4xl">{info.title}</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-navy/75">{info.description}</p></div>
        <Link href={info.other} className={shopTextLink + " text-sm"}>Explore {info.otherName}</Link>
      </div>
      <form id="collection-search" action={"/" + store + "#collection"} className="mt-5 flex max-w-lg scroll-mt-28 items-end gap-2" role="search">
        {selected && <input type="hidden" name="category" value={selected} />}
        <label className="flex-1 text-sm font-semibold">Search {info.name}
          <input name="q" type="search" defaultValue={search} maxLength={100} className={shopInput} placeholder="Search products" />
        </label>
        <button type="submit" aria-label="Search catalog" className={shopPrimary}><Search size={19} aria-hidden="true" /></button>
      </form>
      {categories.length > 0 && <nav aria-label="Filter products by collection" className="flex flex-wrap gap-2 pt-5">
        {[undefined, ...categories].map((item) => <Link key={item ?? "all"} href={categoryHref(item)} aria-current={item === selected ? "page" : undefined}
          className={"inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium " + (item === selected ? "border-gold bg-gold text-navy" : "border-gold/50 bg-white text-navy")}>
          {item ? categoryLabel(item) : "All"}
        </Link>)}
      </nav>}
      {search && <p role="status" className="mt-4 text-sm">{visible.length} results for “{search}”</p>}
      {unavailable ? <p className="py-12 text-center text-sm" role="status">Our collection is temporarily unavailable. Please try again later.</p>
        : visible.length === 0 ? <p className="py-12 text-center text-sm">{search ? "Try another search or collection." : "Our collection is coming soon. Please check back shortly."}</p>
        : <div className="grid grid-cols-2 gap-4 pt-6 sm:gap-6 lg:grid-cols-4">
          {visible.map((product) => <Link key={product.id} href={"/" + store + "/products/" + encodeURIComponent(product.slug)}
            className="group overflow-hidden rounded-2xl border border-[#e8d8b8] bg-white/95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy">
            <div className="relative aspect-[4/5] overflow-hidden bg-cream">
              {product.imageUrl ? <Image src={product.imageUrl} alt="" fill unoptimized sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105" />
                : <div className="grid h-full place-items-center p-3 text-center text-xs text-navy/70">Image coming soon</div>}
            </div>
            <div className="space-y-1 p-3 sm:p-4">
              <h3 className="break-words font-display text-sm font-semibold sm:text-base">{product.name}</h3>
              <p className="text-sm font-semibold">{formatPrice(product.price)}</p>
              {product.sizeLabel && <p className="text-xs text-navy/70">Size {product.sizeLabel}</p>}
              {product.stock === 0 && <p className="text-xs text-navy/75">Out of stock</p>}
            </div>
          </Link>)}
        </div>}
    </div>
  </section>;
}
