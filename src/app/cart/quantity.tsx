"use client";

import { useFormStatus } from "react-dom";
import { shopTextLink } from "@/components/catalog/ShopLayout";

export default function CartQuantity({ quantity, title }: { quantity: number; title: string }) {
  const { pending } = useFormStatus();
  return <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1" aria-busy={pending}>
    <div className="inline-flex items-center rounded-2xl border border-gold/50 bg-cream">
      <button disabled={pending} name="operation" value="decrease" aria-label={"Decrease quantity of " + title} className="min-h-11 min-w-9 rounded-l-2xl hover:bg-gold/15">−</button>
      <span className="min-w-5 text-center text-sm font-semibold">{quantity}</span>
      <button disabled={pending} name="operation" value="increase" aria-label={"Increase quantity of " + title} className="min-h-11 min-w-9 rounded-r-2xl hover:bg-gold/15">+</button>
    </div>
    <button disabled={pending} name="operation" value="remove" aria-label={"Remove " + title} className={shopTextLink + " min-h-11 text-xs"}>Remove</button>
  </div>;
}
