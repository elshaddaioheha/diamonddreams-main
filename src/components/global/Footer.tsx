import Link from "next/link";
import { Facebook, Instagram, MessageCircle } from "lucide-react";
import { accountLinks, companyLinks, homeLink, serviceLinks, shopCategories } from "@/lib/site-navigation";

const groups = [
  { title: "Shop", links: [...shopCategories, { label: "Cart", href: "/cart" }, ...accountLinks] },
  { title: "Services", links: serviceLinks },
  { title: "Company", links: companyLinks },
];
const socials = [
  { icon: Instagram, href: "https://instagram.com/theeventbusinessinstitute", label: "Instagram" },
  { icon: Facebook, href: "https://facebook.com/diamonddreamsevents", label: "Facebook" },
  { icon: MessageCircle, href: "https://wa.me/2348093000380", label: "WhatsApp" },
];
const footerLink = "inline-flex min-h-8 items-center rounded text-sm leading-5 text-cream/80 hover:text-cream hover:underline focus-visible:outline-2 focus-visible:outline-gold";

export default function Footer() {
  return <footer id="contact" className="scroll-mt-24 border-t border-gold/20 bg-navy px-5 pt-10 pb-6 text-cream sm:px-8 lg:px-12 lg:pt-14">
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4 lg:gap-10">
      <div className="col-span-2 md:col-span-1">
        <Link href={homeLink.href} className="font-display text-2xl font-semibold focus-visible:outline-2 focus-visible:outline-gold">Diamond Dreams</Link>
        <p className="mt-3 text-sm leading-6 text-cream/80">Bridal, lifestyle, events, and education in Jos.</p>
        <a href="mailto:hello@diamonddreamsgroup.com" className={footerLink + " mt-2"}>Email enquiries</a>
        <div className="mt-3 flex gap-2">
          {socials.map(({ icon: Icon, href, label }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
            className="grid size-11 place-items-center rounded-full border border-cream/30 text-cream hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-gold">
            <Icon aria-hidden="true" size={17} />
          </a>)}
        </div>
      </div>
      {groups.map(({ title, links }) => <nav key={title} aria-label={title + " footer links"}>
        <h2 className="mb-2 font-display text-base font-semibold text-[#f2d691]">{title}</h2>
        <ul>{links.map(({ label, href }) => <li key={href}><Link href={href} className={footerLink}>{label}</Link></li>)}</ul>
      </nav>)}
    </div>
    <p className="mx-auto mt-8 max-w-7xl border-t border-cream/15 pt-5 text-xs text-cream/65">© {new Date().getFullYear()} Diamond Dreams Group</p>
  </footer>;
}
