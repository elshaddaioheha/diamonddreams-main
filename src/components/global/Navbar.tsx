"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, ShoppingCart, UserRound } from "lucide-react";
import { getSession, signOut } from "next-auth/react";
import { accountLinks, academyLink, homeLink, leapLink, serviceLinks, shopCategories } from "@/lib/site-navigation";
import { shopLoginHref } from "@/lib/shop-format";
import ShopDrawer from "./ShopDrawer";

type MenuName = "shop" | "services" | "account";
const menus = [
  { id: "shop", label: "Shop", links: shopCategories },
  { id: "services", label: "Services", links: serviceLinks },
] as const;
const navLink = "inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-cream hover:text-[#f2d691] focus-visible:outline-2 focus-visible:outline-gold lg:px-3";
const iconLink = "grid size-11 place-items-center rounded-lg text-cream hover:text-[#f2d691] focus-visible:outline-2 focus-visible:outline-gold";
const panel = "absolute top-full z-50 min-w-48 rounded-xl border border-gold/30 bg-cream p-2 text-navy shadow-xl";
const panelLink = "flex min-h-10 w-full items-center rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-gold/20 focus-visible:outline-2 focus-visible:outline-navy";

export default function Navbar() {
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const activeTrigger = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<MenuName | null>(null);
  const [name, setName] = useState("");
  const [returnTo, setReturnTo] = useState(pathname || "/");

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 48);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenu(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(null);
        activeTrigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  function toggle(next: MenuName, button: HTMLButtonElement) {
    activeTrigger.current = button;
    setMenu(menu === next ? null : next);
    if (next === "account" && menu !== "account") {
      setReturnTo(window.location.pathname + window.location.search);
      void getSession().then((session) => setName(session?.user?.name || session?.user?.email || ""));
    }
  }

  return <header ref={header} data-home-top={pathname === "/" && !scrolled}
    className="site-header fixed top-0 z-50 w-full border-b border-gold/15 bg-navy py-2.5 transition-[background-color,border-color,padding] duration-300 motion-reduce:transition-none">
    <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-1 px-3 sm:px-6 md:gap-4 lg:px-12">
      <ShopDrawer />
      <Link href={homeLink.href} onClick={() => setMenu(null)}
        className="flex min-w-0 items-center justify-self-center rounded-md md:justify-self-start focus-visible:outline-2 focus-visible:outline-gold">
        <Image src="/dd-hero-logo.png" alt="Diamond Dreams home" width={180} height={50} preload={false}
          className="h-9 w-auto max-w-full object-contain sm:h-10" />
      </Link>

      <nav aria-label="Main navigation" className="hidden items-center justify-center gap-1 sm:gap-2 md:flex lg:gap-5">
        {menus.map(({ id, label, links }) => <div className="relative" key={id}>
          <button className={navLink} type="button" aria-expanded={menu === id} aria-controls={"nav-" + id}
            onClick={(event) => toggle(id, event.currentTarget)}>
            {label} <ChevronDown aria-hidden="true" size={15} />
          </button>
          <ul id={"nav-" + id} hidden={menu !== id} className={panel + " left-0"}>
            {links.map(({ label, href }) => <li key={href}><Link href={href} onClick={() => setMenu(null)} className={panelLink}>{label}</Link></li>)}
          </ul>
        </div>)}
        {[academyLink, leapLink].map(({ label, href }) => <Link href={href} key={href} onClick={() => setMenu(null)} className={navLink}>{label}</Link>)}
      </nav>

      <div className="flex items-center justify-end gap-1">
        <div className="relative hidden md:block">
          <button type="button" aria-label="Account" aria-controls="nav-account" aria-expanded={menu === "account"}
            onClick={(event) => toggle("account", event.currentTarget)} className={iconLink}><UserRound aria-hidden="true" size={21} /></button>
          <div id="nav-account" hidden={menu !== "account"} className={panel + " right-0"}>
            {name ? <p className="max-w-60 break-words px-3 py-2 text-sm font-semibold">{name}</p>
              : <Link href={shopLoginHref(returnTo)} onClick={() => setMenu(null)} className={panelLink}>Log in / Sign up</Link>}
            {accountLinks.map(({ label, href }) => <Link key={href} href={href} onClick={() => setMenu(null)} className={panelLink}>{label}</Link>)}
            {name && <button type="button" className={panelLink} onClick={() => signOut({ redirectTo: homeLink.href })}>Sign out</button>}
          </div>
        </div>
        <Link href="/cart" className={iconLink} onClick={() => setMenu(null)} aria-label="Cart"><ShoppingCart aria-hidden="true" size={21} /></Link>
      </div>
    </div>
  </header>;
}
