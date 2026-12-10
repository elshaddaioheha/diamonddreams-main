import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/shop-format";

export const shopPanel = "rounded-2xl border border-[#e8d8b8] bg-white/85 p-4 sm:p-5";
export const shopPrimary = "inline-flex min-h-11 items-center justify-center rounded-lg bg-gold px-5 py-2 text-center text-sm font-semibold text-navy transition-colors hover:bg-[#d8b663] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy disabled:cursor-not-allowed disabled:bg-navy/15 disabled:text-navy/50";
export const shopSecondary = "inline-flex min-h-11 items-center justify-center rounded-lg border border-gold bg-cream px-5 py-2 text-center text-sm font-semibold text-navy hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy";
export const shopTextLink = "rounded-sm font-semibold text-[#715516] underline underline-offset-4 hover:text-navy focus-visible:outline-2 focus-visible:outline-navy";
export const shopInput = "mt-1 w-full rounded-xl border border-[#d7c59d] bg-white/90 px-3 py-2.5 text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";

export function ShopLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <main className="dd-shop-pattern min-h-dvh text-navy">
    <div className={"mx-auto flex min-h-dvh flex-col px-5 pb-8 sm:px-8 sm:pb-12 " + (wide ? "max-w-5xl" : "max-w-xl")}>
      {children}
    </div>
  </main>;
}

export function ShopTitle({ title, back, onBack }: { title: string; back?: string; onBack?: () => void }) {
  const className = "absolute left-0 grid min-h-11 min-w-11 place-items-center rounded-lg hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";
  const arrow = <Image src="/shop/arrow-back.svg" alt="" width={44} height={44} unoptimized />;
  return <header className="relative mb-5 flex min-h-20 items-center justify-center sm:mb-7 sm:min-h-24">
    {onBack ? <button type="button" onClick={onBack} className={className} aria-label="Go back">{arrow}</button>
      : back && <Link href={back} className={className} aria-label="Go back">{arrow}</Link>}
    <h1 className="px-12 text-center font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
  </header>;
}

export function ShopActions({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={"mx-auto mt-auto flex w-full max-w-xs flex-col gap-3 pt-10 sm:max-w-none sm:flex-row sm:justify-end " + className}>{children}</div>;
}

export function Totals({ subtotal, delivery, showDelivery = true, title, totalLabel = "Order Total" }: {
  subtotal: number;
  delivery: number | null;
  showDelivery?: boolean;
  title?: string;
  totalLabel?: string;
}) {
  return <section className={shopPanel}>
    {title && <h2 className="mb-3 font-display text-lg font-semibold">{title}</h2>}
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between gap-4"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
      {showDelivery && <div className="flex justify-between gap-4"><dt>Delivery</dt><dd>{delivery === null ? "At checkout" : formatPrice(delivery)}</dd></div>}
      <div className="flex justify-between gap-4 border-t border-[#e8d8b8] pt-3 font-semibold">
        <dt>{totalLabel}</dt><dd>{formatPrice(subtotal + (delivery ?? 0))}</dd>
      </div>
    </dl>
  </section>;
}

export function ShopItem({ item }: { item: { name: string; imageUrl?: string | null; sizeLabel?: string | null; quantity: number; amount: number; weddingDate?: string | null } }) {
  return <div className="flex items-center gap-3 py-2">
    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-cream">
      {item.imageUrl && <Image src={item.imageUrl} alt="" fill sizes="48px" unoptimized className="object-cover" />}
    </div>
    <div className="min-w-0 flex-1">
      <p className="break-words text-sm font-semibold">{item.name}</p>
      <p className="text-xs text-navy/70">{item.sizeLabel ? "Size " + item.sizeLabel + " · " : ""}Qty {item.quantity}</p>
      {item.weddingDate && <p className="mt-1 text-xs text-navy/70">Wedding date {item.weddingDate}</p>}
    </div>
    <p className="shrink-0 text-sm font-semibold">{formatPrice(item.amount)}</p>
  </div>;
}
