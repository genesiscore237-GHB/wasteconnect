import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "WasteConnect — Ensemble pour une ville plus propre et un avenir durable",
  description:
    "WasteConnect relie producteurs, collecteurs, transporteurs, dépôts, vendeurs et acheteurs pour organiser la collecte, la réception et la valorisation des déchets sur un territoire.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
