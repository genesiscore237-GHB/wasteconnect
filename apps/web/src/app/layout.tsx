import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "WasteConnect — Chaque besoin a une capacité quelque part",
  description:
    "WasteConnect relie producteurs, collecteurs, transporteurs, dépôts, vendeurs, acheteurs et recycleurs pour organiser la collecte, la réception et la valorisation des déchets.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
