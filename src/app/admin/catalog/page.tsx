import Link from "next/link";
import { redirect } from "next/navigation";
import type { Product } from "@prisma/client";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { saveProduct } from "./actions";

export const dynamic = "force-dynamic";

function ProductForm({ product }: { product?: Product }) {
  const [store = "bridal", ...parts] = (product?.category ?? "bridal").split(":");
  const input = "mt-1 w-full rounded-lg border border-navy/20 bg-white px-3 py-2 text-navy";
  return <form action={saveProduct} className="grid gap-4 rounded-xl border border-gold/30 bg-white p-5 sm:grid-cols-2">
    {product && <input type="hidden" name="id" value={product.id} />}
    <label className="text-sm font-semibold">Product name<input className={input} name="name" defaultValue={product?.name} required /></label>
    <label className="text-sm font-semibold">Store<select className={input} name="store" defaultValue={store === "girl" || store === "decor" ? store : "bridal"}><option value="bridal">Bridal</option><option value="girl">Diamond Girl</option><option value="decor">Decor</option></select></label>
    <label className="text-sm font-semibold">Collection <span className="font-normal">(e.g. Dresses)</span><input className={input} name="collection" defaultValue={parts.join(":")} /></label>
    <label className="text-sm font-semibold">Price in naira<input className={input} name="price" type="number" min="0" step="0.01" defaultValue={product ? (product.price / 100).toFixed(2) : ""} required /></label>
    <label className="text-sm font-semibold">Size <span className="font-normal">(optional)</span><input className={input} name="sizeLabel" maxLength={40} defaultValue={product?.sizeLabel ?? ""} /></label>
    <label className="text-sm font-semibold">Stock <span className="font-normal">(leave blank for unlimited)</span><input className={input} name="stock" type="number" min="0" step="1" defaultValue={product?.stock ?? ""} /></label>
    <label className="text-sm font-semibold">Image URL or local path<input className={input} name="imageUrl" defaultValue={product?.imageUrl ?? ""} placeholder="https://… or /images/…" /></label>
    <label className="text-sm font-semibold sm:col-span-2">Description<textarea className={input} name="description" rows={3} defaultValue={product?.description} required /></label>
    <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="published" defaultChecked={product?.published ?? false} /> Published</label>
    <button className="rounded-full bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy/85 sm:justify-self-end" type="submit">{product ? "Save changes" : "Add product"}</button>
  </form>;
}

export default async function CatalogAdmin({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=%2Fadmin%2Fcatalog");
  if (session.user.role !== "ADMIN") return <main className="min-h-screen px-6 pt-36 text-center"><h1>Access denied</h1></main>;
  const { error, saved } = await searchParams;
  const products = await db.product.findMany({ where: { OR: [{ category: "bridal" }, { category: { startsWith: "bridal:" } }, { category: "girl" }, { category: { startsWith: "girl:" } }, { category: "decor" }, { category: { startsWith: "decor:" } }] }, orderBy: { createdAt: "desc" } });
  return <main className="min-h-screen bg-cream px-5 pb-24 pt-32 text-navy"><div className="mx-auto max-w-4xl"><div className="flex flex-wrap gap-6"><Link href="/bridal" className="text-sm underline underline-offset-4">← View storefront</Link><Link href="/admin/orders" className="text-sm underline underline-offset-4">Orders and reservations</Link><Link href="/admin/bookings" className="text-sm underline underline-offset-4">Booking requests</Link></div><h1 className="mt-8 font-display text-4xl font-semibold">Manage catalog</h1><p className="mt-3 text-sm text-navy/70">Add products to Bridal, Diamond Girl or Decor. Only published products appear to customers.</p>
    {error && <p role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-800">{error === "invalid" ? "Check the product details and try again." : "Could not save the product. Check that its name is unique and try again."}</p>}
    {saved && <p role="status" className="mt-6 rounded-lg bg-green-50 p-4 text-sm text-green-800">Product saved.</p>}
    <h2 className="mb-4 mt-10 text-xl font-semibold">Add a product</h2><ProductForm />
    <h2 className="mb-4 mt-12 text-xl font-semibold">Existing products</h2>{products.length === 0 ? <p className="text-sm text-navy/70">No products yet.</p> : <div className="space-y-4">{products.map((product) => <details key={product.id} className="rounded-xl border border-gold/30 p-4"><summary className="cursor-pointer font-semibold">{product.name} <span className="text-sm font-normal text-navy/60">· {product.published ? "Published" : "Draft"}</span></summary><div className="mt-4"><ProductForm product={product} /></div></details>)}</div>}
  </div></main>;
}
