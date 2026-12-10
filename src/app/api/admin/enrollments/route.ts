import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAcademyAdmin } from "@/lib/academy-access";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

export async function GET() {
  const isAllowed = await isAcademyAdmin();
  if (!isAllowed) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  try {
    const enrollments = await db.enrollment.findMany({
      orderBy: { enrolledAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          }
        },
        course: {
          select: {
            id: true,
            title: true,
            price: true,
          }
        }
      }
    });

    return NextResponse.json(enrollments);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const isAllowed = await isAcademyAdmin();
  if (!isAllowed) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  try {
    const { action, email, firstName, lastName, courseId, enrollmentId } = await req.json();

    if (action === "create") {
      if (!email || !courseId) {
        return NextResponse.json({ error: "Email and courseId are required." }, { status: 400 });
      }

      // Check if user exists, if not create stub
      let user = await db.user.findUnique({ where: { email } });
      let temporaryPassword: string | undefined;

      if (!user) {
        temporaryPassword = randomBytes(18).toString("base64url");
        const passwordHash = await bcrypt.hash(temporaryPassword, 12);
        user = await db.user.create({
          data: {
            email,
            firstName: firstName || "Offline",
            lastName: lastName || "Learner",
            passwordHash,
            role: "STUDENT"
          }
        });
      }

      const reference = `manual_${Date.now()}`;
      
      const enrollment = await db.enrollment.upsert({
        where: { userId_courseId: { userId: user.id, courseId } },
        create: {
          userId: user.id,
          courseId,
          paystackRef: reference
        },
        update: {}
      });

      return NextResponse.json({
        success: true,
        wasCreated: Boolean(temporaryPassword),
        message: temporaryPassword
          ? `Account created and enrolled for ${email}. Temporary password: ${temporaryPassword}`
          : `Successfully enrolled existing user ${email}.`,
        enrollment
      });
    }

    if (action === "delete") {
      if (!enrollmentId) {
        return NextResponse.json({ error: "enrollmentId is required." }, { status: 400 });
      }

      await db.enrollment.delete({
        where: { id: enrollmentId }
      });

      return NextResponse.json({ success: true, message: "Enrollment revoked successfully." });
    }

    return NextResponse.json({ error: "Invalid action specified." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
