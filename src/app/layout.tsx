import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { BRAND } from "@/data";

// Fonts are stored in the repo (from Fontsource, OFL) so builds never download them
const sans = localFont({
  src: [
    { path: "../fonts/familjen-grotesk-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/familjen-grotesk-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--sans",
});
const display = localFont({
  src: [
    { path: "../fonts/syne-latin-700-normal.woff2", weight: "700" },
    { path: "../fonts/syne-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--display",
});
const mono = localFont({
  src: [
    { path: "../fonts/jetbrains-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/jetbrains-mono-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--mono",
});

export const metadata: Metadata = {
  title: `${BRAND} · Scrubs for doctors, nurses and students`,
  description: "Scrub tops, trousers and full sets, cut and stitched in-house. Order online, pay on delivery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <body>
        {children}
        {/* Vercel Web Analytics; left out of the GitHub Pages build, which Vercel does not host */}
        {!process.env.NEXT_PUBLIC_STATIC_EXPORT && <Analytics />}
      </body>
    </html>
  );
}
