"use server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { BookingStatus } from "@prisma/client";

export async function updateBooking(form: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Access denied.");
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!Object.values(BookingStatus).includes(status as BookingStatus)) throw new Error("Invalid booking status.");
  await db.booking.updateMany({ where: { id }, data: { status: status as BookingStatus } });
  revalidatePath("/admin/bookings");
}
