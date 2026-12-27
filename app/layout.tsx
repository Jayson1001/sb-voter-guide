import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/react";
import GeneralBanner from "@/components/GeneralBanner";
import SiteNav from "@/components/SiteNav";
import { SITE_NAME } from "@/lib/area";
import { guideNav } from "@/lib/guides";
import "./globals.css";

// Font files live in app/fonts (SIL Open Font License) so builds don't
// depend on Google Fonts being reachable.
const quicksand = localFont({
  src: "./fonts/quicksand.woff2",
  weight: "300 700",
  variable: "--font-display",
  display: "swap",
});

const nunito = localFont({
  src: "./fonts/nunito.woff2",
  weight: "200 1000",
  variable: "--font-body",
  display: "swap",
});

// Vercel sets this to the project's own production domain at build time.
const SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "localhost:3000"}`;
const description =
  "A plain-English, nonpartisan voter guide for Burlington, South Burlington, Winooski, Williston, Colchester, Shelburne, Essex and Essex Junction, Vermont.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description,
  openGraph: { title: SITE_NAME, description, type: "website", locale: "en_US", siteName: SITE_NAME },
  twitter: { card: "summary", title: SITE_NAME, description },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${quicksand.variable} ${nunito.variable}`}>
      <body className="font-body bg-cream-100 min-h-screen">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:top-3 focus:left-3 focus:bg-white focus:text-sage-700 focus:font-medium focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-soft"
        >
          Skip to content
        </a>
        <GeneralBanner />
        <SiteNav guides={guideNav} />
        <div id="main" tabIndex={-1}>
          {children}
        </div>
        <Analytics />
      </body>
    </html>
  );
}
