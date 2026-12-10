"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { shopLoginHref, shopReturnPath } from "@/lib/shop-format";

export async function updateWishlist(form: FormData) {
  const returnTo = shopReturnPath(String(form.get("returnTo") ?? ""), "/wishlist");
  const user = (await auth())?.user;
  if (!user?.id) redirect(shopLoginHref(returnTo));
  const productId = String(form.get("productId") ?? "");
  const operation = form.get("operation");
  const key = { userId: user.id, productId };
  if (operation === "remove") {
    await db.wishlistItem.deleteMany({ where: key });
  } else if (operation === "save") {
    const item = await db.product.findFirst({ where: { id: productId, published: true }, select: { id: true } });
    if (item) await db.wishlistItem.upsert({ where: { userId_productId: key }, create: key, update: {} });
  }
  revalidatePath("/wishlist");
  revalidatePath(returnTo.split(/[?#]/)[0]);
}
