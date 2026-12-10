import { randomBytes } from "node:crypto";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { eventTypes, isAppointmentService, services } from "@/lib/appointment-services";
import { lagosDate } from "@/lib/shop-format";
import AppointmentCalendar from "@/components/catalog/AppointmentCalendar";
import { shopInput, shopPanel, shopPrimary, shopTextLink } from "@/components/catalog/ShopLayout";
import { requestAppointment } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Book an Appointment" };

export default async function BookPage({ searchParams }: { searchParams: Promise<{ service?: string; submitted?: string; error?: string }> }) {
  const { error, submitted, service } = await searchParams;
  const key = service && isAppointmentService(service) ? service : "event";
  const info = services[key];
  const user = (await auth())?.user;
  const details = user?.id ? await db.user.findUnique({ where: { id: user.id }, select: { phone: true } }) : null;
  const today = lagosDate();
  return <main className="dd-shop-pattern min-h-dvh px-5 pb-16 pt-28 text-navy sm:px-8">
    <div className="mx-auto max-w-5xl">
      <Link href="/appointments" className={shopTextLink + " text-sm"}>All appointments</Link>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_1.3fr]">
        <section>
          {info.image && <div className="relative mb-5 aspect-[2/1] overflow-hidden rounded-2xl">
            <Image src={info.image} alt="" fill className="object-cover" sizes="(max-width: 1024px) 96vw, 45vw" />
          </div>}
          <h1 className="font-display text-3xl font-semibold">{info.page}</h1><p className="mt-2 text-sm text-navy/75">{info.detail}</p>
        </section>
        {submitted === "1" ? <section role="status" className={shopPanel}>
          <h2 className="font-display text-xl font-semibold">Request received</h2>
          <p className="mt-2 text-sm">Our team will contact you to confirm your appointment.</p>
          <Link href={user ? "/appointments#my-appointments" : "/"} className={shopPrimary + " mt-5"}>{user ? "My appointments" : "Back to Home"}</Link>
        </section> : <form action={requestAppointment} className={shopPanel + " grid gap-4 sm:grid-cols-2"}>
          <input type="hidden" name="requestToken" value={randomBytes(32).toString("hex")} />
          <input type="hidden" name="service" value={key} />
          <div className="sm:col-span-2"><h2 className="font-display text-xl font-semibold">Book appointment</h2>
            <p className="mt-1 text-sm text-navy/70">Our team will confirm your requested date.</p></div>
          {error && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm sm:col-span-2">
            {error === "unavailable" ? "We couldn’t save your request. Please try again." : "Check your details and choose a date that hasn’t passed."}
          </p>}
          <label className="text-sm font-semibold">Your name<input className={shopInput} name="name" autoComplete="name" defaultValue={user?.name ?? ""} minLength={2} maxLength={120} required /></label>
          <label className="text-sm font-semibold">Phone number<input className={shopInput} name="phone" type="tel" autoComplete="tel" defaultValue={details?.phone ?? ""} minLength={7} maxLength={40} required /></label>
          <label className="text-sm font-semibold">Email <span className="font-normal">(optional)</span><input className={shopInput} name="email" type="email" autoComplete="email" defaultValue={user?.email ?? ""} maxLength={254} /></label>
          <label className="text-sm font-semibold">Event type{key !== "event" && <span className="font-normal"> (optional)</span>}
            <select className={shopInput} name="eventType" defaultValue="" required={key === "event"}>
              <option value="">Select an event type</option>{eventTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <AppointmentCalendar min={today} />
          <label className="text-sm font-semibold sm:col-span-2">Anything we should know?
            <textarea className={shopInput} name="notes" rows={3} maxLength={2000} />
          </label>
          <button className={shopPrimary + " sm:col-span-2"}>Request Appointment</button>
        </form>}
      </div>
    </div>
  </main>;
}
