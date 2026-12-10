import type { MetadataRoute } from "next";
import { academyLink, appointmentsLink, companyLinks, leapLink, shopCategories } from "@/lib/site-navigation";
import { siteMeta } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...shopCategories.map(({ href }) => href.split("#")[0]), "/bridal/size-guide", appointmentsLink.href,
    ...companyLinks.filter(({ href }) => href !== academyLink.href && href !== leapLink.href).map(({ href }) => href)];
  return [
    ...paths.map((path) => ({ url: new URL(path, siteMeta.url).href })),
    { url: siteMeta.academyUrl + "/" },
    { url: siteMeta.leapUrl + "/" },
  ];
}
