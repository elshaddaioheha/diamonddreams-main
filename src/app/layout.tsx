import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import SiteChrome from "@/components/global/SiteChrome";
import { siteMeta } from "@/lib/seo";
import "./globals.css";

// Diamond Dreams type system fallbacks for offline compilation
const playfair = { variable: "playfair-font" };
const lato = { variable: "lato-font" };
const cormorant = { variable: "cormorant-font" };

export const metadata: Metadata = {
  metadataBase: new URL(siteMeta.url),
  title: {
    default: "Diamond Dreams Conglomerate",
    template: "%s | Diamond Dreams Conglomerate",
  },
  description: siteMeta.description,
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
  authors: [{ name: "Dr. Emma Collins" }],
  creator: "Diamond Dreams Conglomerate",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    title: "Diamond Dreams Conglomerate",
    description: siteMeta.description,
    siteName: "Diamond Dreams Conglomerate",
    images: [siteMeta.ogImage],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Diamond Dreams Conglomerate",
    description: siteMeta.description,
    images: [siteMeta.ogImage],
  },
  icons: {
    icon: "/ddlogo-dark.JPG",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://diamonddreamsgroup.com/#org",
      name: "Diamond Dreams Conglomerate",
      url: "https://diamonddreamsgroup.com",
      logo: "https://diamonddreamsgroup.com/dd-hero-logo.png",
      sameAs: [
        "https://instagram.com/theeventbusinessinstitute",
        "https://facebook.com/diamonddreamsevents",
      ],
    },
    {
      "@type": "EducationalOrganization",
      name: "The Event Business Institute",
      description:
        "Training and coaching for event planning entrepreneurs in Nigeria and Africa, a subsidiary of Diamond Dreams Conglomerate.",
      offers: [
        {
          "@type": "Course",
          name: "Introduction to Event Planning Business",
          description: "Build your event business foundation from the ground up.",
          provider: { "@id": "https://diamonddreamsgroup.com/#org" },
        },
        {
          "@type": "Course",
          name: "The Authority Event Planner™",
          description:
            "Systems and strategy for established planners ready to scale.",
          provider: { "@id": "https://diamonddreamsgroup.com/#org" },
        },
      ],
    },
    {
      "@type": "Person",
      name: "Dr. Emma Collins",
      jobTitle: "Founder & CEO",
      worksFor: { "@id": "https://diamonddreamsgroup.com/#org" },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${playfair.variable} ${lato.variable} ${cormorant.variable} font-body antialiased bg-cream text-navy`}
      >
        {/*
          Master layout for the umbrella brand. SiteChrome mounts the global
          Navbar/Footer across every pillar (and hides them on auth screens
          and the authenticated academy app, which carry their own chrome).
        */}
        <SiteChrome>{children}</SiteChrome>
        <Analytics />
      </body>
    </html>
  );
}
