"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { MAX_CART_ITEMS, MAX_QUANTITY, readCart, writeCart } from "@/lib/cart";
import { expirePendingOrders } from "@/lib/orders";
import { dateFromInput, lagosDate } from "@/lib/shop-format";

export async function addToCart(form: FormData) {
  const id = String(form.get("productId") ?? "");
  const weddingDate = String(form.get("weddingDate") ?? "");
  if (weddingDate && (!dateFromInput(weddingDate) || weddingDate < lagosDate())) redirect("/cart?error=date");
  await expirePendingOrders();
  const product = await db.product.findFirst({ where: { id, published: true } });
  if (!product || product.stock === 0) redirect("/cart?error=unavailable");
  const lines = await readCart();
  const line = lines.find((item) => item.productId === id);
  const quantity = (line?.quantity ?? 0) + 1;
  if ((!line && lines.length >= MAX_CART_ITEMS) || quantity > MAX_QUANTITY || (product.stock !== null && quantity > product.stock)) redirect("/cart?error=quantity");
  if (line) line.quantity = quantity;
  else lines.push({ productId: id, quantity: 1 });
  const cartLine = line ?? lines.at(-1);
  if (cartLine && weddingDate && (product.category === "bridal" || product.category?.startsWith("bridal:"))) {
    cartLine.weddingDate = weddingDate;
  }
  await writeCart(lines);
  revalidatePath("/cart");
  redirect("/cart");
}

export async function updateCart(form: FormData) {
  const id = String(form.get("productId") ?? "");
  const operation = String(form.get("operation") ?? "");
  const lines = await readCart();
  const line = lines.find((item) => item.productId === id);
  if (!line || !["remove", "increase", "decrease"].includes(operation)) redirect("/cart");
  if (operation === "remove" || (operation === "decrease" && line.quantity === 1)) {
    await writeCart(lines.filter((item) => item.productId !== id));
  } else if (operation === "decrease") {
    line.quantity -= 1;
    await writeCart(lines);
  } else {
    const product = await db.product.findFirst({ where: { id, published: true } });
    if (!product || line.quantity >= MAX_QUANTITY || (product.stock !== null && line.quantity >= product.stock)) redirect("/cart?error=quantity");
    line.quantity += 1;
    await writeCart(lines);
  }
  revalidatePath("/cart");
  redirect("/cart");
}
