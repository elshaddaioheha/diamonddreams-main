import { auth, signOut } from "@/auth";
import Link from "next/link";
import Image from "next/image";

export default async function LmsLayout({ children }: { children: React.ReactNode }) {
  const user = (await auth())?.user;

  return <div className="flex min-h-screen flex-col bg-background">
    <header className="flex flex-wrap items-center justify-between gap-2 bg-brand px-4 py-3 text-white sm:px-6">
      <Link href="/academy" className="flex items-center gap-2 rounded focus-visible:outline-2 focus-visible:outline-gold">
        <Image src="/tebi-logo.png" alt="" width={40} height={40} className="object-contain" />
        <span className="font-display text-lg font-semibold">TEBI Academy</span>
      </Link>
      <nav aria-label="Academy navigation" className="flex flex-wrap items-center gap-3 text-sm sm:gap-5">
        <Link href="/academy#courses" className="text-white/85 hover:text-white">Browse Courses</Link>
        {user ? <>
          <Link href="/academy/dashboard" className="text-white/85 hover:text-white">My Courses</Link>
          {user.role === "ADMIN" && <Link href="/academy/admin" className="font-semibold text-gold">Admin Dashboard</Link>}
          <form action={async () => { "use server"; await signOut({ redirectTo: "/academy" }); }}>
            <button className="text-white/85 hover:text-white">Sign out</button>
          </form>
        </> : <Link href="/login?callbackUrl=%2Facademy%2Fdashboard" className="text-white/85 hover:text-white">Sign in</Link>}
      </nav>
    </header>
    <main className="flex-1">{children}</main>
  </div>;
}
