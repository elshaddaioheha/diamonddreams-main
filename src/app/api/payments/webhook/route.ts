import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { finalizeOrderPayment } from "@/lib/orders";
import { isShopReference } from "@/lib/shop-payment";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature") ?? "";
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Payment verification is unavailable." }, { status: 503 });

  const expected = crypto
    .createHmac("sha512", secret)
    .update(body)
    .digest("hex");

  if (!/^[a-f0-9]{128}$/i.test(signature) || !crypto.timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(signature, "hex"))) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  const event = JSON.parse(body) as {
    event: string;
    data: {
      status: string;
      reference: string;
      amount: number;
      currency: string;
      metadata?: { courseId?: string; userId?: string; isAnonymous?: boolean };
    };
  };

  if (event.event === "charge.success" && event.data.status === "success") {
    if (event.data.reference && isShopReference(event.data.reference)) {
      const recorded = await finalizeOrderPayment(event.data.reference, event.data.amount, event.data.currency);
      return recorded ? NextResponse.json({ received: true }) : NextResponse.json({ error: "Payment could not be matched to the order." }, { status: 409 });
    }
    const { courseId, userId } = event.data.metadata ?? {};
    if (!courseId || !userId || event.data.metadata?.isAnonymous) {
      return NextResponse.json({ received: true });
    }
    const reference = event.data.reference;

    await db.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      create: { userId, courseId, paystackRef: reference },
      update: {},
    });
  }

  return NextResponse.json({ received: true });
}
