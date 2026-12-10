export const siteMeta = {
  name: "Diamond Dreams Conglomerate",
  shortName: "Diamond Dreams",
  url: "https://diamonddreamsgroup.com",
  academyUrl: "https://tebi.diamonddreamsgroup.com",
  leapUrl: "https://leap.diamonddreamsgroup.com",
  description:
    "Shop bridal, Diamond Girl, and décor collections, book event services and Diamond Garden visits in Jos, and explore the Diamond Dreams Academy and LEAP Foundation.",
  keywords: [
    "diamond dreams events",
    "diamond dreams decor",
    "diamond dreams bridal and flower",
    "diamond dreams foundation",
    "the event business institute",
    "TEBI",
    "LEAP",
    "event planning business Nigeria",
    "event planning courses Africa",
    "how to price event planning services",
    "event business coaching",
    "event planner training Jos Nigeria",
    "profitable event business",
    "event planning systems",
    "Dr Emma Collins TEBI",
    "Diamond Dreams Conglomerate",
  ],
  ogImage: "/bride_and_groom1.JPG",
  twitter: "@TEBIInstitute",
};

export function generatePageMeta(title: string, description?: string) {
  return {
    title: `${title} | ${siteMeta.shortName}`,
    description: description ?? siteMeta.description,
    openGraph: {
      title,
      description: description ?? siteMeta.description,
      url: siteMeta.url,
      siteName: siteMeta.name,
      images: [siteMeta.ogImage],
      type: "website" as const,
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description: description ?? siteMeta.description,
      images: [siteMeta.ogImage],
    },
  };
}
