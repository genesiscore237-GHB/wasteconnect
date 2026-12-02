import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { fr } from "@wasteconnect/i18n";
import { BottomNav } from "@/components/app/bottom-nav";
import { DemoBanner } from "@/components/app/demo-banner";

export const metadata: Metadata = {
  title: fr.app.meta.title,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function MobileAppLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-[var(--wc-bg)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface shadow-sm sm:my-4 sm:min-h-[calc(100dvh-2rem)] sm:rounded-[2rem] sm:border sm:border-line sm:shadow-xl">
        <DemoBanner />
        <div className="flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))]">
          {children}
        </div>
        <Toaster position="top-center" richColors closeButton />
        <BottomNav />
      </div>
    </div>
  );
}
