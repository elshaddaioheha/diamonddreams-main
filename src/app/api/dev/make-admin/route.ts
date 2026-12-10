import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { isLocalAcademyPreview } from "@/lib/academy-access";

export async function POST(req: NextRequest) {
  if (!isLocalAcademyPreview(req.headers.get("host"))) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const user = await db.user.update({
    where: { email: session.user.email },
    data: { role: "ADMIN" },
  });

  return NextResponse.json({
    success: true,
    message: `User ${user.email} successfully elevated to ADMIN role! Please sign out and sign back in to refresh your session.`,
    user: { email: user.email, role: user.role }
  });
}
