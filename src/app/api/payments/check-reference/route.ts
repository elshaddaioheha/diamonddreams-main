import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isLocalAcademyPreview } from "@/lib/academy-access";

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference");
  if (!reference) {
    return NextResponse.json({ error: "Reference is required." }, { status: 400 });
  }

  try {
    // Development/inspect mode bypass
    if (reference.startsWith("dev-test-ref")) {
      if (!isLocalAcademyPreview(req.headers.get("host"))) {
        return NextResponse.json({ error: "Transaction invalid." }, { status: 400 });
      }
      const course = await db.course.findFirst({ where: { slug: reference.split("_")[1], published: true }, select: { id: true } });
      if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
      return NextResponse.json({
        status: "success",
        metadata: {
          courseId: course.id,
          email: "inspector@example.com",
          firstName: "Dev",
          lastName: "Inspector"
        }
      });
    }

    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
      }
    );

    const data = await verifyRes.json();
    if (!verifyRes.ok || !data.status || data.data?.status !== "success" ||
        data.data.reference !== reference || data.data.metadata?.isAnonymous !== true) {
      return NextResponse.json({ error: "Transaction invalid or not successful." }, { status: 400 });
    }

    return NextResponse.json({
      status: "success",
      metadata: data.data.metadata
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
