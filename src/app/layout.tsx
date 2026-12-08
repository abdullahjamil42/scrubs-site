import type { Metadata } from "next";
import { Familjen_Grotesk, JetBrains_Mono, Syne } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/data";

const sans = Familjen_Grotesk({ subsets: ["latin"], weight: ["400", "500"], variable: "--sans" });
const display = Syne({ subsets: ["latin"], weight: ["700", "800"], variable: "--display" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--mono" });

export const metadata: Metadata = {
  title: `${BRAND} · Scrubs for doctors, nurses and students`,
  description: "Scrub tops, trousers and full sets, cut and stitched in-house. Order online, pay on delivery.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
