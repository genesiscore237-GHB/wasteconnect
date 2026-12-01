import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WasteConnect — Réseau territorial des besoins et des solutions",
  description:
    "WasteConnect relie producteurs, collecteurs, transporteurs, dépôts, vendeurs, acheteurs et recycleurs pour organiser la collecte, la réception et la valorisation des déchets.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
