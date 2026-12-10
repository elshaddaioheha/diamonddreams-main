"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/global/Navbar";
import Footer from "@/components/global/Footer";

const BARE_PREFIXES = [
    "/login", "/register", "/academy/dashboard", "/academy/courses", "/academy/admin",
    "/courses", "/dashboard", "/cart", "/checkout", "/orders", "/wishlist",
    "/bridal/size-guide", "/size-guide", "/products",
];

export default function SiteChrome({ children }: { children: React.ReactNode }) {
    const pathname = usePathname() ?? "/";
    const isBare = BARE_PREFIXES.some(
        (p) => pathname === p || pathname.startsWith(p + "/")
    );

    if (isBare || /^\/(?:bridal|girl|decor)\/products\//.test(pathname)) return <>{children}</>;

    return (
        <>
            <Navbar />
            {children}
            <Footer />
        </>
    );
}
