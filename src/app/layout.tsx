import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { amiri, cormorant, jakarta } from "@/app/fonts";
import { ConciergeDock } from "@/components/layout/ConciergeDock";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { institute } from "@/config/institute";
import { getContactLinks, getPublicBrand } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(institute.siteUrl),
  title: {
    default: `${institute.name} | ${institute.subtitle}`,
    template: `%s | ${institute.name}`,
  },
  description: institute.seo.description,
  keywords: institute.seo.keywords,
  applicationName: institute.name,
  openGraph: {
    type: "website",
    siteName: institute.name,
    title: `${institute.name} | ${institute.subtitle}`,
    description: institute.seo.description,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: `${institute.name} | ${institute.subtitle}`,
    description: institute.seo.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0A2F24",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const brand = getPublicBrand();
  const contact = getContactLinks();

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable} ${amiri.variable}`}>
      <body className="min-h-dvh antialiased">
        <MotionProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <SiteHeader brand={brand} contact={contact} />
          <main id="main">{children}</main>
          <SiteFooter />
          <ConciergeDock brand={brand} contact={contact} />
        </MotionProvider>
      </body>
    </html>
  );
}
