"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { categoryFor, type Storefront } from "@/lib/catalog";

export async function saveProduct(form: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Access denied.");

  const id = String(form.get("id") ?? "");
  const name = String(form.get("name") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const store = String(form.get("store") ?? "");
  const collection = String(form.get("collection") ?? "").trim();
  const imageUrl = String(form.get("imageUrl") ?? "").trim();
  const sizeLabel = String(form.get("sizeLabel") ?? "").trim();
  if (sizeLabel.length > 40) redirect("/admin/catalog?error=invalid");
  const priceText = String(form.get("price") ?? "").trim();
  const stockText = String(form.get("stock") ?? "").trim();
  const validPrice = /^\d+(?:\.\d{1,2})?$/.test(priceText);
  const [naira, fraction = ""] = priceText.split(".");
  const price = validPrice ? Number(naira) * 100 + Number(fraction.padEnd(2, "0")) : NaN;
  const stock = stockText === "" ? null : Number(stockText);
  const slug = slugify(name, { lower: true, strict: true });
  if (!name || !slug || !description || !["bridal", "girl", "decor"].includes(store) || collection.includes(":") || !Number.isSafeInteger(price) || price < 0 || price > 2147483647 || (stock !== null && (!/^\d+$/.test(stockText) || !Number.isSafeInteger(stock) || stock > 2147483647)) || (imageUrl && !/^https?:\/\//i.test(imageUrl) && !(imageUrl.startsWith("/") && !imageUrl.startsWith("//")))) {
    redirect("/admin/catalog?error=invalid");
  }

  const data = { name, description, category: categoryFor(store as Storefront, collection), imageUrl: imageUrl || null, sizeLabel: sizeLabel || null, price, stock, published: form.get("published") === "on" };
  try {
    if (id) await db.product.update({ where: { id }, data });
    else await db.product.create({ data: { ...data, slug } });
  } catch (error) {
    console.error("Unable to save product", error);
    redirect("/admin/catalog?error=save");
  }
  revalidatePath("/bridal");
  revalidatePath("/girl");
  revalidatePath("/decor");
  redirect("/admin/catalog?saved=1");
}
