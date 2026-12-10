import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { services } from "@/lib/appointment-services";
import { formatShopDate } from "@/lib/shop-format";
import { updateBooking } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=%2Fadmin%2Fbookings");
  if (session.user.role !== "ADMIN") return <main className="min-h-screen px-6 pt-36 text-center"><h1>Access denied</h1></main>;
  const bookings = await db.booking.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return <main className="min-h-screen bg-cream px-5 pb-24 pt-32 text-navy">
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap gap-6">
        <Link href="/admin/catalog" className="text-sm underline">Manage catalog</Link>
        <Link href="/admin/orders" className="text-sm underline">Orders and reservations</Link>
      </div>
      <h1 className="mt-6 font-display text-4xl font-semibold">Appointment requests</h1>
      <p className="mt-3 text-sm text-navy/75">Contact the customer before confirming their request.</p>
      <div className="mt-8 space-y-4">{bookings.length === 0 ? <p>No appointment requests yet.</p> : bookings.map((booking) =>
        <article key={booking.id} className="rounded-2xl border border-gold/25 bg-white p-6">
          <div className="flex flex-wrap justify-between gap-3">
            <h2 className="text-lg font-semibold">{booking.contactName ?? "Customer"}</h2><span className="text-sm font-semibold">{booking.status}</span>
          </div>
          <p className="mt-3 text-sm">{Object.values(services).find(({ type }) => type === booking.type)?.name ?? "Appointment"}{booking.eventType && " · " + booking.eventType}</p>
          <p className="mt-1 text-sm">{[booking.contactPhone, booking.contactEmail].filter(Boolean).join(" · ")}</p>
          {booking.preferredDate && <p className="mt-1 text-sm">Preferred date {formatShopDate(booking.preferredDate)}</p>}
          {booking.notes && <p className="mt-3 whitespace-pre-line text-sm leading-6 text-navy/75">{booking.notes}</p>}
          <form action={updateBooking} className="mt-5 flex flex-wrap items-end gap-3">
            <input type="hidden" name="id" value={booking.id} />
            <label className="text-sm font-semibold">Request status
              <select name="status" defaultValue={booking.status} className="ml-3 rounded-lg border border-navy/20 px-3 py-2 font-normal">
                <option value="REQUESTED">Requested</option><option value="CONFIRMED">Confirmed</option>
                <option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option>
              </select>
            </label>
            <button className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white">Update status</button>
          </form>
        </article>)}
      </div>
    </div>
  </main>;
}
