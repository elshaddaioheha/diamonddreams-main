import type { Metadata } from "next";
import Link from "next/link";
import BridalHero from "@/components/bridal/hero";
import Storefront from "@/components/catalog/Storefront";

export const metadata: Metadata = {
  title: "Bridal",
  alternates: { canonical: "/bridal" },
};

export const dynamic = "force-dynamic";

export default async function BridalPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category, q } = await searchParams;
  return (
    <main>
      <BridalHero />
      <div className="bg-cream px-5 py-6 text-center">
        <Link href="/decor/book?service=bridal" className="inline-flex min-h-11 items-center rounded-lg bg-gold px-5 text-sm font-semibold text-navy">Book a Bridal Fitting</Link>
      </div>
      <Storefront store="bridal" category={category} query={q} />
    </main>
  );
}
