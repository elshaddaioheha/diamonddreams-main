import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import authConfig from "@/auth.config";
import { siteMeta } from "@/lib/seo";

const { auth } = NextAuth(authConfig);
type PillarRoute = { landing: string; aliases?: readonly string[]; service?: "decoration" | "event" | "garden" };

const pillars: Readonly<Record<string, PillarRoute>> = {
  tebi: { landing: "/academy", aliases: ["/courses", "/dashboard", "/confirm-payment"] },
  bridal: { landing: "/bridal", aliases: ["/products", "/size-guide"] },
  girl: { landing: "/girl", aliases: ["/products"] },
  decor: { landing: "/decor", aliases: ["/products"] },
  decoration: { landing: "/decor/book", service: "decoration" },
  events: { landing: "/decor/book", service: "event" },
  garden: { landing: "/decor/book", service: "garden" },
  leap: { landing: "/foundation/leap" },
};
const groupHostname = new URL(siteMeta.url).hostname;

function isPath(path: string, prefix: string) {
  return path === prefix || path.startsWith(prefix + "/");
}

export default auth((req) => {
  const url = req.nextUrl;
  const { pathname } = url;
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const [subdomain, ...domain] = host.split(".");
  const isGroupHost = domain.join(".") === groupHostname;
  const pillar = isGroupHost && Object.hasOwn(pillars, subdomain) ? pillars[subdomain] : null;

  if (pathname === "/home") {
    return NextResponse.redirect(new URL("/", pillar ? siteMeta.url : url), 308);
  }

  const destination = url.clone();
  if (pillar && pathname === "/") {
    destination.pathname = pillar.landing;
    if (pillar.service) destination.searchParams.set("service", pillar.service);
  } else if (pillar?.aliases?.some((alias) => isPath(pathname, alias))) {
    destination.pathname = pillar.landing + pathname;
  }

  const target = destination.pathname;
  const protectedAcademy = isPath(target, "/academy/dashboard") || isPath(target, "/academy/admin") ||
    /^\/academy\/courses\/[^/]+\/lessons(?:\/|$)/.test(target);
  if (protectedAcademy && !req.auth?.user) {
    const signIn = new URL("/login", url);
    signIn.searchParams.set("callbackUrl", pathname + url.search);
    return NextResponse.redirect(signIn);
  }

  if (target !== pathname) {
    return NextResponse.rewrite(destination);
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
