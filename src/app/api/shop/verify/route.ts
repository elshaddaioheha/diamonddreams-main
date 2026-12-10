import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hasCallbackProof, isShopReference, verifyShopPayment } from "@/lib/shop-payment";

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference") ?? "";
  const proof = req.nextUrl.searchParams.get("return") ?? "";
  if (!isShopReference(reference) || (reference.startsWith("dd-order-") && !hasCallbackProof(reference, proof))) {
    return NextResponse.redirect(new URL("/cart", req.url));
  }
  const order = await db.order.findUnique({ where: { paystackRef: reference }, select: { guestToken: true } });
  if (!order?.guestToken) return NextResponse.redirect(new URL("/cart", req.url));

  const result = await verifyShopPayment(reference);
  const destination = new URL("/orders/" + order.guestToken, req.url);
  if (result !== "verified") destination.searchParams.set("payment", result);
  return NextResponse.redirect(destination);
}
