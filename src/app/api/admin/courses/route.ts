import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAcademyAdmin } from "@/lib/academy-access";
import slugify from "slugify";

export async function GET() {
  const isAllowed = await isAcademyAdmin();
  if (!isAllowed) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const courses = await db.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" }
          }
        }
      }
    }
  });

  return NextResponse.json(courses);
}

export async function POST(req: NextRequest) {
  const isAllowed = await isAcademyAdmin();
  if (!isAllowed) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  try {
    const { id, title, description, tier, price, published } = await req.json();

    if (!title || !tier || price === undefined) {
      return NextResponse.json({ error: "Title, tier, and price are required." }, { status: 400 });
    }

    const slug = slugify(title, { lower: true, strict: true });

    if (id) {
      // Update existing course
      const updated = await db.course.update({
        where: { id },
        data: {
          title,
          slug,
          description: description ?? "",
          tier,
          price: parseInt(price),
          published: Boolean(published),
        }
      });
      return NextResponse.json(updated);
    } else {
      // Create new course
      const created = await db.course.create({
        data: {
          title,
          slug,
          description: description ?? "",
          tier,
          price: parseInt(price),
          published: Boolean(published),
        }
      });
      return NextResponse.json(created, { status: 201 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
