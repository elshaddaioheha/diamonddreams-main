"use client";

import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import BrandFilm from "@/components/home/BrandFilm";
import { shopPrimary } from "@/components/catalog/ShopLayout";
import { academyLink, serviceCategories, shopCategories } from "@/lib/site-navigation";

const [bridal, girl, decor] = shopCategories;
const [decoration, , garden] = serviceCategories;
const slides = [
  {
    title: "Diamond Dreams",
    description: "Shop bridal and lifestyle collections, book event services, and discover the Diamond Dreams Academy.",
    image: "/home/diamond-dreams-wedding.png",
    position: "center 45%",
    portrait: true,
    href: "#shop",
    action: "Shop Collections",
  },
  {
    title: "Diamond Dreams Academy",
    description: "Courses and coaching for event professionals.",
    image: "/ceo.jpg",
    position: "center 20%",
    href: academyLink.href,
    action: "Explore the Academy",
  },
  { ...decoration, title: "Event Decoration", action: "Book a Consultation" },
  { ...bridal, title: "Bridal Dresses & Accessories", portrait: true, action: "Shop Bridal" },
  { ...girl, title: girl.label, action: "Shop Diamond Girl" },
  { ...garden, title: garden.label, image: "/home/event-planning.jpg", position: "center", action: "Book a Garden Visit" },
  {
    title: "Diamond Dreams Mall",
    description: "Explore bridal wear, gifts, and décor from our collections.",
    image: decor.image,
    position: "center",
    href: "#shop",
    action: "Browse Collections",
  },
];

const motionQuery = "(prefers-reduced-motion: reduce)";
const controls = "grid size-7 shrink-0 place-items-center rounded-full hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-gold sm:size-8";

function subscribeToMotion(listener: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export default function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [rotation, setRotation] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const rotationButton = useRef<HTMLButtonElement>(null);
  const motionAllowed = useSyncExternalStore(subscribeToMotion, () => !window.matchMedia(motionQuery).matches, () => false);
  const playing = rotation ?? motionAllowed;
  const rotating = playing && !hovered;
  const next = (active + 1) % slides.length;
  const slide = slides[active];

  useEffect(() => {
    if (!rotating) return;
    const timeout = window.setTimeout(() => setActive(next), 6000);
    return () => window.clearTimeout(timeout);
  }, [next, rotating]);

  return (
    <section
      aria-labelledby="homepage-heading"
      aria-roledescription="carousel"
      className="relative isolate flex min-h-[31rem] items-end overflow-hidden bg-navy pt-24 pb-5 text-white sm:min-h-[35rem] sm:pb-8"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (event.target !== rotationButton.current || event.target.matches(":focus-visible")) setRotation(false);
      }}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-20">
        {slides.map((item, index) => (index === 0 || index === active || index === next) && (
          <div key={item.title} className={"absolute inset-0 " + (item.portrait ? "md:left-[42%]" : "")}>
            <Image src={item.image} alt="" fill sizes={item.portrait ? "(min-width: 768px) 58vw, 100vw" : "100vw"} preload={index === 0}
              style={{ objectPosition: item.position }}
              className={"object-cover motion-safe:transition-opacity motion-safe:duration-300 " + (index === 0 || index === active ? "opacity-100" : "opacity-0")} />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#091628] from-5% via-[#091628]/70 to-[#091628]/25 md:bg-linear-to-r md:from-[#091628] md:via-[#091628]/75 md:to-[#091628]/25" />

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl" role="group" aria-label={`${active + 1} of ${slides.length}`} aria-roledescription="slide" aria-live={rotating ? "off" : "polite"}>
          <h1 id="homepage-heading" className={active === 0 ? "font-display text-[clamp(2.75rem,8vw,5.4rem)] font-semibold leading-[0.98] tracking-tight" : "sr-only"}>
            Diamond <span className="font-accent font-medium italic text-[#f2d691]">Dreams</span>
          </h1>
          {active !== 0 && <h2 className="font-display text-[clamp(2.35rem,7vw,4.5rem)] leading-none font-semibold tracking-tight">{slide.title}</h2>}
          <p className="mt-4 max-w-lg text-sm leading-6 text-white/95 sm:text-base sm:leading-7">{slide.description}</p>
          <div className="mt-6 flex flex-wrap gap-2 sm:gap-3">
            <Link href={slide.href} className={shopPrimary + " focus-visible:ring-2 focus-visible:ring-white"}>{slide.action}</Link>
            <Link href="#services" className="inline-flex min-h-11 items-center rounded-lg border border-white/75 bg-navy/45 px-4 text-sm font-semibold text-white hover:bg-white hover:text-navy focus-visible:outline-2 focus-visible:outline-gold">Book a Service</Link>
          </div>
        </div>
        <div className="mt-2"><BrandFilm /></div>

        <div aria-label="Hero slides" role="group" className="mt-2 flex items-center justify-center sm:mt-4">
          <button ref={rotationButton} type="button" className={controls} aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            onClick={() => setRotation(!playing)}>
            {playing ? <Pause aria-hidden="true" size={15} /> : <Play aria-hidden="true" size={15} />}
          </button>
          {slides.map((item, index) => (
            <button key={item.title} type="button" className={controls} aria-label={`Show ${item.title}`} aria-current={active === index ? "true" : undefined}
              onClick={() => { setRotation(false); setActive(index); }}>
              <span aria-hidden="true" className={"size-2 rounded-full " + (active === index ? "bg-[#f2d691]" : "border border-white bg-white/25")} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
