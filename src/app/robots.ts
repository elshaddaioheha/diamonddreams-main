import type { MetadataRoute } from "next";
import { siteMeta } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/academy/admin", "/orders/", "/api/"] },
    sitemap: new URL("/sitemap.xml", siteMeta.url).href,
  };
}
