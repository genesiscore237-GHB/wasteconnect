import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WasteConnect — GENESIS CORE",
  description:
    "Plateforme de gestion, de collecte et de valorisation des déchets — socle en construction.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
