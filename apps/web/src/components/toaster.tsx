"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster({
  closeButton = true,
  richColors = true,
}: {
  closeButton?: boolean;
  richColors?: boolean;
}) {
  return (
    <SonnerToaster
      theme="light"
      richColors={richColors}
      position="top-right"
      closeButton={closeButton}
    />
  );
}
