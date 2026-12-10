import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import HeroCarousel from "@/components/home/HeroCarousel";
import { shopTextLink } from "@/components/catalog/ShopLayout";
import { academyLink, appointmentsLink, bridalFittingLink, leapLink, serviceCategories, shopCategories } from "@/lib/site-navigation";

export const metadata: Metadata = { alternates: { canonical: "/" } };

type Category = { label: string; href: string; description: string; image: string | null; position?: string };
const sectionWidth = "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12";

function CategoryCard({ category, fitting = false }: { category: Category; fitting?: boolean }) {
  return <article className="flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-[#e8d8b8] bg-white shadow-sm">
    <Link href={category.href} className="group flex flex-1 flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-navy">
      <div className={"relative aspect-[4/3] overflow-hidden sm:aspect-[16/10] " + (category.image ? "bg-cream" : "bg-[#e8eddf]")}>
        {category.image && <Image src={category.image} alt="" fill sizes="(max-width: 767px) 47vw, (max-width: 1280px) 32vw, 390px"
          style={{ objectPosition: category.position }} className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />}
        {!category.image && <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,#f6f1d9_0%,transparent_68%),linear-gradient(145deg,#e6eadb_15%,#c7d6bd_100%)]" />}
      </div>
      <div className="flex flex-1 items-start justify-between gap-1 p-3 sm:p-5">
        <div>
          <h3 className="font-display text-[1.02rem] leading-tight font-semibold sm:text-xl">{category.label}</h3>
          <p className="mt-1 text-xs leading-relaxed text-navy/70 sm:text-sm">{category.description}</p>
        </div>
        <ArrowUpRight aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-[#856622]" />
      </div>
    </Link>
    {fitting && <Link href={bridalFittingLink.href} className={shopTextLink + " mx-3 mb-3 -mt-1 w-fit text-xs sm:mx-5 sm:mb-5 sm:text-sm"}>Book a Bridal Fitting</Link>}
  </article>;
}

function CategorySection({ id, title, categories, service = false }: {
  id: string; title: string; categories: readonly Category[]; service?: boolean;
}) {
  return <section id={id} className="scroll-mt-24" aria-labelledby={id + "-heading"}>
    <div className={"py-9 sm:py-14 " + sectionWidth}>
      <h2 id={id + "-heading"} className="mb-5 font-display text-2xl font-semibold leading-tight sm:mb-7 sm:text-3xl">{title}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 sm:gap-5 lg:gap-7">
        {categories.map((category) => <CategoryCard key={category.href} category={category} fitting={category === shopCategories[0]} />)}
      </div>
      {service && <Link href={appointmentsLink.href} className={shopTextLink + " mt-5 inline-flex min-h-11 items-center gap-2 text-sm"}>
        View All Appointments <ArrowUpRight aria-hidden="true" size={16} />
      </Link>}
    </div>
  </section>;
}

export default function HomePage() {
  return <main id="main-content" className="bg-cream text-navy">
    <HeroCarousel />

    <div className="dd-shop-pattern">
      <CategorySection id="shop" title="Shop Collections" categories={shopCategories} />
      <CategorySection id="services" title="Book a Service" categories={serviceCategories} service />
    </div>

    <section className={"grid gap-4 py-10 sm:py-14 md:grid-cols-2 lg:gap-7 " + sectionWidth} aria-label="Academy and Foundation">
      <article className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-2xl bg-navy p-5 text-cream sm:gap-6 sm:p-7">
        <div><h2 className="font-display text-xl font-semibold sm:text-2xl">Diamond Dreams Academy</h2>
          <p className="mt-2 text-sm leading-relaxed text-cream/80">Courses and coaching for event professionals through the Event Business Institute.</p>
          <Link href={academyLink.href} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#f2d691] underline underline-offset-4">Explore the Academy <ArrowUpRight aria-hidden="true" size={16} /></Link></div>
        <Image src="/tebi-logo.png" alt="" width={108} height={108} className="h-auto w-16 object-contain sm:w-24" />
      </article>
      <article className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-2xl border border-[#e8d8b8] bg-white p-5 sm:gap-6 sm:p-7">
        <div><h2 className="font-display text-xl font-semibold sm:text-2xl">The LEAP Foundation</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy/75">Mentorship and opportunities for young creatives and entrepreneurs.</p>
          <Link href={leapLink.href} className={shopTextLink + " mt-4 inline-flex min-h-11 items-center gap-2 text-sm"}>Explore LEAP <ArrowUpRight aria-hidden="true" size={16} /></Link></div>
        <Image src="/leap-logo-dark.png" alt="" width={108} height={108} className="h-auto w-16 object-contain sm:w-24" />
      </article>
    </section>

    <section className={"grid items-center gap-6 pb-12 md:grid-cols-[12rem_1fr] md:gap-9 md:pb-16 " + sectionWidth} aria-labelledby="story-heading">
      <div className="relative aspect-[4/3] w-full max-w-[18rem] overflow-hidden rounded-2xl bg-white md:aspect-square">
        <Image src="/ceo.jpg" alt="Dr. Emma Collins" fill sizes="(max-width: 767px) 288px, 192px" className="object-cover object-top" />
      </div>
      <div><h2 id="story-heading" className="font-display text-2xl font-semibold sm:text-3xl">Meet Dr. Emma Collins</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-navy/75 sm:text-base">The founder and CEO of Diamond Dreams Group brings together events, retail, and education from Jos.</p>
        <Link href="/about" className={shopTextLink + " mt-3 inline-flex min-h-11 items-center gap-2 text-sm"}>Read Our Story <ArrowUpRight aria-hidden="true" size={16} /></Link></div>
    </section>
  </main>;
}
