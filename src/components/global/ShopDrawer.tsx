"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { getSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { accountLinks, companyLinks, homeLink, serviceLinks, shopCategories } from "@/lib/site-navigation";
import { shopLoginHref } from "@/lib/shop-format";

const groups = [
  { heading: "Shop", links: shopCategories },
  { heading: "Services", links: serviceLinks },
  { heading: "Company", links: companyLinks },
  { heading: "Account", links: [...accountLinks, { label: "Cart", href: "/cart" }] },
];
const menuLink = "flex min-h-11 items-center rounded-md px-2 text-sm font-medium hover:bg-white focus-visible:outline-2 focus-visible:outline-navy aria-[current=page]:font-bold";

export default function ShopDrawer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const [current, setCurrent] = useState(pathname || "/");
  const [accountName, setAccountName] = useState("");
  const close = () => dialog.current?.close();

  async function open() {
    setCurrent(window.location.pathname + window.location.search);
    dialog.current?.showModal();
    const session = await getSession();
    setAccountName(session?.user?.name || session?.user?.email || "");
  }

  return <>
    <button ref={trigger} type="button" className="grid size-11 place-items-center rounded-md text-cream focus-visible:outline-2 focus-visible:outline-gold md:hidden"
      onClick={open} aria-label="Open navigation" aria-haspopup="dialog"><Menu aria-hidden="true" size={23} /></button>
    <dialog ref={dialog} aria-label="Diamond Dreams navigation"
      className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(88vw,355px)] max-w-none overscroll-contain bg-cream p-0 text-navy shadow-xl backdrop:bg-navy/65"
      onClose={() => trigger.current?.focus()} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div className="min-h-full px-5 py-4 sm:px-6">
        <div className="flex items-center justify-between">
          <Link href={homeLink.href} onClick={close} aria-label="Diamond Dreams home" className="rounded-md focus-visible:outline-2 focus-visible:outline-navy">
            <Image src="/shop/brand.png" alt="" width={108} height={108} className="max-h-14 w-auto object-contain" />
          </Link>
          <button type="button" aria-label="Close navigation" onClick={close} className="grid size-11 place-items-center rounded-lg hover:bg-white focus-visible:outline-2 focus-visible:outline-navy">
            <X aria-hidden="true" size={22} />
          </button>
        </div>
        {accountName ? <p className="mt-3 break-words px-2 text-sm font-semibold">{accountName}</p>
          : <Link href={shopLoginHref(current)} onClick={close}
            className="mt-3 flex min-h-11 items-center rounded-lg bg-gold px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">Log in / Sign up</Link>}
        <nav aria-label="Main navigation" className="mt-3">
          <Link href={homeLink.href} onClick={close} className={menuLink}>{homeLink.label}</Link>
          {groups.map(({ heading, links }) => <section key={heading} className="my-2 border-t border-gold/30 pt-2">
            <h2 className="px-2 pt-1 text-xs font-bold text-[#715516]">{heading}</h2>
            <ul>{links.map(({ label, href }) => <li key={href}>
              <Link href={href} onClick={close} className={menuLink}
                aria-current={current === href.split("#")[0] ? "page" : undefined}>{label}</Link>
            </li>)}</ul>
          </section>)}
        </nav>
        {accountName && <button type="button" onClick={() => signOut({ redirectTo: homeLink.href })}
          className="min-h-11 rounded-md px-2 text-sm font-semibold underline underline-offset-4">Sign out</button>}
      </div>
    </dialog>
  </>;
}
