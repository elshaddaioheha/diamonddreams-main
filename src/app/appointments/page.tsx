import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { services } from "@/lib/appointment-services";
import { formatShopDate, shopLoginHref } from "@/lib/shop-format";
import { shopPanel, shopPrimary, shopTextLink } from "@/components/catalog/ShopLayout";

export const metadata = { title: "Appointments", alternates: { canonical: "/appointments" } };
export const dynamic = "force-dynamic";
const statusLabel = { REQUESTED: "Request received", CONFIRMED: "Confirmed", COMPLETED: "Completed", CANCELLED: "Cancelled" };

export default async function AppointmentsPage() {
  const user = (await auth())?.user;
  const bookings = user?.id ? await db.booking.findMany({
    where: { userId: user.id }, take: 20, orderBy: { createdAt: "desc" },
    select: { id: true, type: true, status: true, preferredDate: true, scheduledAt: true },
  }) : [];
  return <main className="dd-shop-pattern min-h-dvh px-5 pb-16 pt-28 text-navy sm:px-8">
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-semibold">Appointments</h1>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">{Object.entries(services).map(([key, service]) => <li key={key} className={shopPanel}>
        <h2 className="font-display text-lg font-semibold">{service.name}</h2><p className="mt-1 text-sm text-navy/75">{service.detail}</p>
        <Link href={"/decor/book?service=" + key} className={shopPrimary + " mt-4"}>Book appointment<span className="sr-only"> for {service.name}</span></Link>
      </li>)}</ul>
      <section id="my-appointments" className="mt-10 scroll-mt-28">
        <h2 className="font-display text-xl font-semibold">My Appointments</h2>
        {!user?.id ? <Link href={shopLoginHref("/appointments#my-appointments")} className={shopTextLink + " mt-3 inline-block text-sm"}>Sign in to view your appointments</Link>
          : !bookings.length ? <p className="mt-3 text-sm">You haven’t requested an appointment yet.</p>
            : <ul className="mt-3 space-y-3">{bookings.map((booking) => <li key={booking.id} className={shopPanel}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                <span>{Object.values(services).find(({ type }) => type === booking.type)?.name ?? "Appointment"}</span>
                <span>{statusLabel[booking.status]}</span>
              </div>
              {booking.scheduledAt ? <p className="mt-1 text-sm">{formatShopDate(booking.scheduledAt, true)} (Lagos time)</p>
                : booking.preferredDate && <p className="mt-1 text-sm text-navy/75">Preferred date {formatShopDate(booking.preferredDate)}</p>}
            </li>)}</ul>}
      </section>
    </div>
  </main>;
}
