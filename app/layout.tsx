import type { Metadata } from "next";
import { Quicksand, Nunito } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import GeneralBanner from "@/components/GeneralBanner";
import SiteNav from "@/components/SiteNav";
import { SITE_NAME } from "@/lib/area";
import "./globals.css";

const quicksand = Quicksand({
  subsets: ["latin"],
  variable: '--font-display',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: '--font-body',
  display: 'swap',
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
        <SiteNav />
        <div id="main" tabIndex={-1}>
          {children}
        </div>
        <Analytics />
      </body>
    </html>
  );
}
