import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { shopTextLink } from "@/components/catalog/ShopLayout";
import { academyLink, appointmentsLink, leapLink, shopCategories } from "@/lib/site-navigation";

export const metadata: Metadata = {
  title: "Our Story",
  description: "Meet Dr. Emma Collins and explore the events, retail, education, and foundation work of Diamond Dreams Group.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <main className="bg-cream px-5 pt-28 pb-16 text-navy sm:px-8 lg:px-12">
    <div className="mx-auto max-w-6xl">
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-14">
        <div className="relative aspect-[4/5] w-full max-w-[29rem] overflow-hidden rounded-2xl bg-white">
          <Image src="/ceo.jpg" alt="Dr. Emma Collins, founder and CEO of Diamond Dreams Group" fill sizes="(max-width: 767px) 92vw, 440px" className="object-cover object-top" />
        </div>
        <section aria-labelledby="story">
          <h1 id="story" className="font-display text-4xl font-semibold sm:text-5xl">Our Story</h1>
          <p className="mt-5 text-base leading-7 text-navy/80">Led by Dr. Emma Collins in Jos, Diamond Dreams Group brings together bridal and lifestyle retail, decoration, event planning, and education for creative professionals.</p>
          <p className="mt-4 text-base leading-7 text-navy/80">Through the Event Business Institute, Dr. Collins teaches event professionals how to build structured businesses. The LEAP Foundation extends that work through mentorship and opportunities for young creatives and entrepreneurs.</p>
          <p className="mt-5 font-semibold">Dr. Emma Collins</p><p className="text-sm text-navy/75">Founder and CEO</p>
        </section>
      </div>
      <nav aria-label="Explore Diamond Dreams" className="mt-10 flex flex-wrap gap-x-5 gap-y-3 border-t border-gold/40 pt-6">
        {[shopCategories[0], appointmentsLink, academyLink, leapLink].map(({ label, href }) => <Link key={href} href={href} className={shopTextLink + " text-sm"}>{label}</Link>)}
      </nav>
    </div>
  </main>;
}
