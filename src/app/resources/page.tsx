import type { Metadata } from "next";
import Link from "next/link";
import { shopPanel, shopTextLink } from "@/components/catalog/ShopLayout";
import { appointmentsLink } from "@/lib/site-navigation";

export const metadata: Metadata = { title: "Resources", alternates: { canonical: "/resources" } };
const resources = [
  { title: "Bridal Size Guide", href: "/bridal/size-guide", description: "Take your bust, waist, and hip measurements and compare them with the dress-size chart." },
  { title: "Appointment directory", href: appointmentsLink.href, description: "Find the right booking form and request a preferred date." },
  { title: "Academy courses", href: "/academy#courses", description: "Explore the Event Business Institute’s programmes for event professionals." },
];

export default function ResourcesPage() {
  return <main className="dd-shop-pattern min-h-dvh px-5 pt-28 pb-16 text-navy sm:px-8 lg:px-12">
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-4xl font-semibold">Resources</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {resources.map(({ title, href, description }) => <article key={href} className={shopPanel}>
          <h2 className="font-display text-lg font-semibold"><Link href={href} className={shopTextLink}>{title}</Link></h2>
          <p className="mt-2 text-sm leading-6 text-navy/75">{description}</p>
        </article>)}
      </div>
    </div>
  </main>;
}
