"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster({ closeButton = true }: { closeButton?: boolean }) {
  return (
    <SonnerToaster
      richColors
      position="top-right"
      closeButton={closeButton}
    />
  );
}
