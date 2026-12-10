import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Storefront from "@/components/catalog/Storefront";
import { serviceCategories } from "@/lib/site-navigation";

export const metadata: Metadata = { title: "Decoration and Decor Items", alternates: { canonical: "/decor" } };
export const dynamic = "force-dynamic";

export default async function DecorPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category, q } = await searchParams;
  return <main>
    <section className="relative flex min-h-[620px] items-end overflow-hidden bg-navy px-6 pb-20 pt-36 text-white sm:px-10 lg:px-16">
      <Image src="/decor1.JPG" alt="" fill priority sizes="100vw" className="object-cover opacity-45" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/55 to-navy/25" />
      <div className="relative mx-auto w-full max-w-7xl">
        <h1 className="max-w-2xl font-display text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">Decoration and Decor Items</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-white/85">Request styling for your event or space, or shop flowers, vases, and decor pieces.</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href={serviceCategories[0].href} className="rounded-full bg-gold px-6 py-3 text-sm font-semibold text-navy hover:bg-gold/85">Book Decoration</Link>
          <Link href="#collection" className="rounded-full border border-white/70 px-6 py-3 text-sm font-semibold hover:bg-white hover:text-navy">Shop Decor Items</Link>
        </div>
      </div>
    </section>
    <Storefront store="decor" category={category} query={q} />
  </main>;
}
