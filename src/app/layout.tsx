import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

// The fonts are kept in the site (src/fonts, from @fontsource 5.3.0, OFL: IBM-Plex-OFL.txt), not fetched from
// Google at build time: a failed fetch on Cloudflare's builder failed the whole build (2026-12-01).
const ibmPlexSans = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-700-normal.woff2", weight: "700", style: "normal" }
  ],
  display: "swap",
  variable: "--font-plex-sans"
});

// body prose, the printed-manual voice; Plex Sans remains for
// display-font fallbacks and to match the small print on the panels
const ibmPlexSerif = localFont({
  src: [
    { path: "../fonts/ibm-plex-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-serif-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ibm-plex-serif-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/ibm-plex-serif-latin-700-normal.woff2", weight: "700", style: "normal" }
  ],
  display: "swap",
  variable: "--font-plex-serif"
});

export const metadata: Metadata = {
  title: "SHAPETAKER | vcv rack modules",
  description: "portfolio and manuals for shapetaker vcv rack modules."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className={`${ibmPlexSans.variable} ${ibmPlexSerif.variable}`} data-scroll-behavior="smooth" lang="en">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
