"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { dateFromInput, lagosDate } from "@/lib/shop-format";
import { eventTypes, isAppointmentService, services } from "@/lib/appointment-services";

export async function requestAppointment(form: FormData) {
  const requestToken = String(form.get("requestToken") ?? "");
  const serviceValue = String(form.get("service") ?? "");
  const service = isAppointmentService(serviceValue) ? serviceValue : "event";
  const path = "/decor/book?service=" + service;
  const contactName = String(form.get("name") ?? "").trim();
  const contactPhone = String(form.get("phone") ?? "").trim();
  const contactEmail = String(form.get("email") ?? "").trim().toLowerCase();
  const eventType = String(form.get("eventType") ?? "");
  const date = String(form.get("date") ?? "");
  const notes = String(form.get("notes") ?? "").trim();
  const preferredDate = dateFromInput(date);
  if (!/^[a-f0-9]{64}$/.test(requestToken) || contactName.length < 2 || contactName.length > 120 ||
      contactPhone.length < 7 || contactPhone.length > 40 ||
      (contactEmail && (contactEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail))) ||
      (service === "event" ? !eventTypes.includes(eventType) : !!eventType && !eventTypes.includes(eventType)) ||
      !preferredDate || date < lagosDate() || notes.length > 2000) redirect(path + "&error=details");
  const session = await auth();
  try {
    await db.booking.upsert({ where: { requestToken }, create: {
      requestToken, type: services[service].type, contactName, contactPhone,
      contactEmail: contactEmail || null, eventType: eventType || null, preferredDate,
      notes: notes || null, userId: session?.user?.id,
    }, update: {} });
  } catch (error) {
    console.error("Could not save appointment request", error);
    redirect(path + "&error=unavailable");
  }
  revalidatePath("/admin/bookings");
  revalidatePath("/appointments");
  redirect(path + "&submitted=1");
}
