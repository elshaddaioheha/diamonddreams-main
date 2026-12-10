import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const input = await req.json().catch(() => null);
  const firstName = typeof input?.firstName === "string" ? input.firstName.trim() : "";
  const lastName = typeof input?.lastName === "string" ? input.lastName.trim() : "";
  const email = typeof input?.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input?.password === "string" ? input.password : "";
  const phone = typeof input?.phone === "string" ? input.phone.trim() : "";
  const storefront = input?.storefront === true;

  if (!firstName || !lastName || firstName.length + lastName.length > 120) {
    return NextResponse.json({ error: "Enter your first and last name." }, { status: 400 });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return NextResponse.json({ error: "Use a password of at least 8 characters and at most 72 bytes." }, { status: 400 });
  }
  if (storefront && (phone.length < 7 || phone.length > 40)) {
    return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
  }

  const duplicate = () => NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  const existing = await db.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } }, select: { id: true } });
  if (existing) return duplicate();
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const user = await db.user.create({
      data: { firstName, lastName, email, passwordHash, ...(storefront ? { phone, role: "CUSTOMER" } : {}) },
      select: { id: true, email: true, firstName: true, lastName: true },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === "P2002") return duplicate();
    throw error;
  }
}
