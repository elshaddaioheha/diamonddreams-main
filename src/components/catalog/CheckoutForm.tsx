"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { placeOrder } from "@/app/checkout/actions";
import { formatPrice } from "@/lib/shop-format";
import { ShopActions, ShopItem, ShopLayout, ShopTitle, Totals, shopInput, shopPanel, shopPrimary, shopSecondary, shopTextLink } from "./ShopLayout";

type Step = "review" | "address" | "delivery" | "payment" | "reservation";
type Payment = "bank_transfer" | "card" | "mall";
type Delivery = "delivery" | "pickup";
type Draft = {
  name: string; email: string; phone: string; address: string; city: string; state: string; notes: string;
  delivery: Delivery; payment: Payment | "";
};
type Item = Parameters<typeof ShopItem>[0]["item"];
type SavedDraft = { cartKey: string; token: string; draft: Draft; savedAt: number };

export const checkoutDraftKey = "dd_checkout_draft";
const fields = [
  { name: "name", label: "Full name", autoComplete: "name", min: 2, max: 120 },
  { name: "email", label: "Email address", autoComplete: "email", type: "email", max: 254 },
  { name: "phone", label: "Phone number", autoComplete: "tel", type: "tel", min: 7, max: 40 },
  { name: "address", label: "Street address", autoComplete: "street-address", min: 5, max: 220 },
  { name: "city", label: "City", autoComplete: "address-level2", min: 2, max: 70 },
  { name: "state", label: "State", autoComplete: "address-level1", min: 2, max: 70 },
] as const;
const methods = [
  { id: "bank_transfer", title: "Bank Transfer", description: "Transfer from your bank account", icon: "bank-transfer.svg" },
  { id: "card", title: "Card Payment", description: "Visa, Mastercard, Verve", icon: "card.svg" },
  { id: "mall", title: "Pay at Mall", description: "Reserve your items and pay at our store", icon: "mall.svg" },
] as const;
const stepTitles = {
  review: "Checkout", address: "Address Details", delivery: "Delivery Method",
  payment: "Payment", reservation: "Reservation Details",
};
const errors: Record<string, string> = {
  stock: "An item is no longer available in that quantity. Please review your cart.",
  price: "A price changed. Review the updated total before placing your order.",
  details: "Please check your contact, delivery and payment details.",
  unavailable: "We couldn’t save your order. Please try again.",
};

function contactReady(draft: Draft) {
  return draft.name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()) &&
    draft.phone.trim().length >= 7 && (draft.delivery === "pickup" || (
      draft.address.trim().length >= 5 && draft.city.trim().length >= 2 && draft.state.trim().length >= 2));
}

function activeStep(draft: Draft): Step {
  const step = new URLSearchParams(window.location.search).get("step");
  if (step === "address" || step === "delivery") return step;
  if (step === "payment" && contactReady(draft)) return step;
  if (step === "reservation" && draft.delivery === "pickup" && draft.payment === "mall" && contactReady(draft)) return step;
  return "review";
}

function PlaceOrderButton({ mall = false }: { mall?: boolean }) {
  const { pending } = useFormStatus();
  return <button className={shopPrimary} disabled={pending}>
    {pending ? (mall ? "Reserving items…" : "Opening Paystack…") : (mall ? "Confirm Reservation" : "Continue to Paystack")}
  </button>;
}

export default function CheckoutForm({ items, mallAddress, deliveryFee, token, cartKey, name, email, phone, loginHref, error }: {
  items: Item[]; mallAddress: string; deliveryFee: number; token: string; cartKey: string;
  name: string; email: string; phone: string; loginHref: string | null; error?: string;
}) {
  const [draft, setDraft] = useState<Draft>({
    name, email, phone, address: "", city: "", state: "", notes: "", delivery: "delivery", payment: "",
  });
  const [orderToken, setOrderToken] = useState(token);
  const [step, setStep] = useState<Step>("review");
  const [showError, setShowError] = useState(!!error);
  const fee = draft.delivery === "delivery" ? deliveryFee : 0;
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const address = [draft.address, draft.city, draft.state, draft.notes].map((part) => part.trim()).filter(Boolean).join(", ");

  useEffect(() => {
    const readDraft = () => {
      try {
        const saved = JSON.parse(sessionStorage.getItem(checkoutDraftKey) ?? "null") as SavedDraft | null;
        return saved?.cartKey === cartKey && /^[a-f0-9]{64}$/.test(saved.token) &&
          Date.now() - saved.savedAt < 45 * 60 * 1000 ? saved : null;
      } catch { return null; }
    };
    const restore = () => {
      const saved = readDraft();
      if (saved) {
        setDraft(saved.draft);
        setOrderToken(saved.token);
        setStep(activeStep(saved.draft));
      } else {
        setStep("review");
      }
    };
    const frame = requestAnimationFrame(restore);
    window.addEventListener("popstate", restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", restore);
    };
  }, [cartKey]);

  function update(next: Draft) {
    setDraft(next);
    try {
      const saved = { cartKey, token: orderToken, draft: next, savedAt: Date.now() };
      sessionStorage.setItem(checkoutDraftKey, JSON.stringify(saved));
    } catch { /* Checkout remains usable when browser storage is disabled. */ }
  }

  function go(next: Step, replace = false) {
    const url = new URL("/checkout", window.location.href);
    if (next !== "review") url.searchParams.set("step", next);
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setShowError(false);
    setStep(next);
  }

  function continueToPayment() {
    update(draft);
    go(contactReady(draft) ? "payment" : "address");
  }

  function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = { ...draft };
    for (const field of [...fields.map((item) => item.name), "notes" as const]) {
      if (data.has(field)) next[field] = String(data.get(field)).trim();
    }
    update(next);
    go("review", true);
  }

  function saveDelivery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const delivery = new FormData(event.currentTarget).get("delivery") === "pickup" ? "pickup" : "delivery";
    update({ ...draft, delivery, payment: delivery === "delivery" && draft.payment === "mall" ? "" : draft.payment });
    go("review", true);
  }

  const orderItems = <section className={shopPanel}>
    <h2 className="font-display text-lg font-semibold">Order Summary</h2>
    <ul className="divide-y divide-[#e8d8b8]">{items.map((item, index) => <li key={index}><ShopItem item={item} /></li>)}</ul>
  </section>;

  function orderForm(mall: boolean) {
    return <form action={placeOrder} className="contents">
      {Object.entries({ token: orderToken, name: draft.name, email: draft.email, phone: draft.phone,
        delivery: draft.delivery, address, payment: draft.payment, quotedTotal: subtotal + fee,
      }).map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}
      <ShopActions><PlaceOrderButton mall={mall} /></ShopActions>
    </form>;
  }

  return <ShopLayout wide={step === "review"}>
    <ShopTitle title={stepTitles[step]} back={step === "review" ? "/cart" : undefined}
      onBack={step === "review" ? undefined : () => go(step === "reservation" ? "payment" : "review", true)} />
    {showError && error && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm">{errors[error] ?? errors.details}</p>}

    {step === "review" && <>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="space-y-4">
          {orderItems}
          <section className={shopPanel}>
            <div className="mb-2 flex justify-between gap-4">
              <h2 className="font-display text-lg font-semibold">{draft.delivery === "delivery" ? "Delivery Address" : "Contact Details"}</h2>
              <button type="button" className={shopTextLink + " text-sm"} onClick={() => go("address")}>{draft.name && draft.phone ? "Edit" : "Add details"}</button>
            </div>
            {draft.name && <p className="font-semibold">{draft.name}</p>}
            {draft.phone && <p className="text-sm">{draft.phone}</p>}
            {draft.delivery === "delivery" && draft.address && <p className="break-words text-sm">{address}</p>}
            {!contactReady(draft) && <p className="text-sm text-navy/70">Add your contact {draft.delivery === "delivery" ? "and delivery details" : "details"}.</p>}
            {loginHref && !draft.email && <Link href={loginHref} className={shopTextLink + " mt-2 inline-block text-sm"}>Sign in</Link>}
          </section>
          <section className={shopPanel}>
            <div className="mb-2 flex justify-between gap-4"><h2 className="font-display text-lg font-semibold">Delivery Method</h2>
              <button type="button" className={shopTextLink + " text-sm"} onClick={() => go("delivery")}>Change</button></div>
            <p className="font-semibold">{draft.delivery === "delivery" ? "Deliver to me" : "Pick up at our store"}</p>
            <p className="text-sm text-navy/75">{draft.delivery === "delivery" ? "Delivery to your address" : mallAddress}</p>
          </section>
        </div>
        <Totals subtotal={subtotal} delivery={fee} showDelivery={draft.delivery === "delivery"} />
      </div>
      <ShopActions><button type="button" className={shopPrimary} onClick={continueToPayment}>Continue to Payment</button></ShopActions>
    </>}

    {step === "address" && <form onSubmit={saveAddress} className="flex flex-1 flex-col">
      <section className={shopPanel + " space-y-4"}>
        {fields.slice(0, draft.delivery === "delivery" ? fields.length : 3).map((field) =>
          <label key={field.name} className="block text-sm font-semibold">{field.label}
            <input className={shopInput} name={field.name} autoComplete={field.autoComplete} defaultValue={draft[field.name]}
              type={"type" in field ? field.type : "text"} minLength={"min" in field ? field.min : undefined} maxLength={field.max} required />
          </label>)}
        {draft.delivery === "delivery" && <label className="block text-sm font-semibold">Additional delivery information <span className="font-normal">(optional)</span>
          <textarea name="notes" rows={2} maxLength={125} className={shopInput} placeholder="Landmark or delivery instructions" defaultValue={draft.notes} />
        </label>}
      </section>
      <ShopActions><button className={shopPrimary}>{draft.delivery === "delivery" ? "Save Address" : "Save Contact Details"}</button></ShopActions>
    </form>}

    {step === "delivery" && <form onSubmit={saveDelivery} className="flex flex-1 flex-col">
      <fieldset className="space-y-3">
        <legend className="mb-4 font-semibold">How would you like to receive your order?</legend>
        <label className={shopPanel + " flex cursor-pointer justify-between gap-4 has-checked:border-gold"}>
          <span><span className="block font-semibold">Deliver to me</span><span className="text-sm text-navy/75">Delivery to your address · {formatPrice(deliveryFee)}</span></span>
          <input name="delivery" value="delivery" type="radio" defaultChecked={draft.delivery === "delivery"} className="accent-navy" />
        </label>
        <label className={shopPanel + " flex cursor-pointer justify-between gap-4 has-checked:border-gold"}>
          <span><span className="block font-semibold">Pick up at our store</span><span className="text-sm text-navy/75">{mallAddress} · Free</span></span>
          <input name="delivery" value="pickup" type="radio" defaultChecked={draft.delivery === "pickup"} className="accent-navy" />
        </label>
      </fieldset>
      <ShopActions><button className={shopPrimary}>Save Delivery Method</button></ShopActions>
    </form>}

    {step === "payment" && <>
      <fieldset className="mb-8 space-y-3">
        <legend className="mb-3 font-semibold">Payment method</legend>
        {methods.filter(({ id }) => id !== "mall" || draft.delivery === "pickup").map((method) => <label key={method.id}
          className={shopPanel + " flex cursor-pointer items-center gap-3 border-gold has-checked:bg-[#fbf4df]"}>
          <span className="grid size-9 shrink-0 place-items-center">
            <Image src={"/shop/" + method.icon} alt="" width={method.id === "mall" ? 35 : 25} height={method.id === "mall" ? 35 : 25} unoptimized />
          </span>
          <span className="flex-1"><span className="block text-sm font-semibold">{method.title}</span>
            <span className="block text-xs text-navy/75">{method.description}</span></span>
          <input name="method" type="radio" className="size-5 accent-navy" checked={draft.payment === method.id}
            onChange={() => update({ ...draft, payment: method.id })} />
        </label>)}
      </fieldset>
      <Totals subtotal={subtotal} delivery={fee} showDelivery={draft.delivery === "delivery"} />
      {draft.payment && draft.payment !== "mall" ? orderForm(false)
        : <ShopActions><button type="button" className={shopPrimary} disabled={!draft.payment} onClick={() => go("reservation")}>Continue</button></ShopActions>}
    </>}

    {step === "reservation" && <>
      <div className="space-y-4">
        <section className={shopPanel}><h2 className="font-display text-lg font-semibold">Reserve and pay at our store</h2>
          <p className="mt-2 text-sm">{mallAddress}</p><p className="mt-2 text-sm text-navy/75">Your items will be held for five days.</p></section>
        {orderItems}
        <Totals subtotal={subtotal} delivery={0} showDelivery={false} />
        <button type="button" className={shopSecondary} onClick={() => go("payment", true)}>Change payment method</button>
      </div>
      {orderForm(true)}
    </>}
  </ShopLayout>;
}
