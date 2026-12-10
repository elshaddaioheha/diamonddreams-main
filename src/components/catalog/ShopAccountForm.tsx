"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ShopLayout, ShopTitle, shopInput, shopPanel, shopPrimary, shopTextLink } from "./ShopLayout";

export default function ShopAccountForm({ returnTo, register }: { returnTo: string; register: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const alternate = "/login?shop=1&callbackUrl=" + encodeURIComponent(returnTo) + (register ? "" : "&mode=register");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setError("");
    setPending(true);
    try {
      if (register) {
        const names = String(form.get("fullName") ?? "").trim().split(/\s+/);
        const response = await fetch("/api/auth/register", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: names[0], lastName: names.slice(1).join(" "), email, password,
            phone: form.get("phone"), storefront: true,
          }),
        });
        if (!response.ok) {
          const result = await response.json();
          setError(result.error ?? "Could not create your account.");
          return;
        }
      }
      const result = await signIn("credentials", { email, password, redirect: false });
      if (!result?.ok || result.error) {
        setError(register ? "Your account was created. Sign in to continue." : "Check your email address and password.");
        if (register) router.push(alternate);
        return;
      }
      router.push(returnTo);
      router.refresh();
    } catch {
      setError("We couldn’t connect. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return <ShopLayout>
    <ShopTitle title={register ? "Create Account" : "Sign In"} back={register ? alternate : returnTo} />
    <Image src="/shop/brand.png" alt="Diamond Dreams" width={108} height={108} className="mx-auto mb-5 max-h-24 w-auto object-contain" />
    <form onSubmit={submit} className={shopPanel + " space-y-4"}>
      {register && <p className="text-center text-sm text-navy/75">Save your favourites and keep track of your orders.</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {register && <label className="block text-sm font-semibold">Full name
        <input className={shopInput} name="fullName" maxLength={120} autoComplete="name" placeholder="Your full name" required />
      </label>}
      <label className="block text-sm font-semibold">Email address
        <input className={shopInput} name="email" type="email" maxLength={254} autoComplete="email" placeholder="you@example.com" required />
      </label>
      {register && <label className="block text-sm font-semibold">Phone number
        <input className={shopInput} name="phone" type="tel" minLength={7} maxLength={40} autoComplete="tel" required />
      </label>}
      <label className="block text-sm font-semibold">Password
        <input className={shopInput} name="password" type={showPassword ? "text" : "password"}
          minLength={register ? 8 : undefined} maxLength={128} autoComplete={register ? "new-password" : "current-password"} required />
      </label>
      <button type="button" className={shopTextLink + " text-xs"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
        {showPassword ? "Hide password" : "Show password"}
      </button>
      <button className={shopPrimary + " w-full"} disabled={pending}>
        {pending ? (register ? "Creating account…" : "Signing in…") : (register ? "Create Account" : "Sign In")}
      </button>
    </form>
    <p className="mt-5 text-center text-sm">{register ? "Already have an account? " : "New to Diamond Dreams? "}
      <Link href={alternate} className={shopTextLink}>{register ? "Sign In" : "Create Account"}</Link>
    </p>
  </ShopLayout>;
}
