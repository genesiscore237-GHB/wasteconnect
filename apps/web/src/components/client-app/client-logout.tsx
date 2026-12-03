"use client";

import { signOut } from "next-auth/react";
import { fr } from "@wasteconnect/i18n";
import { Button } from "@/components/ui/button";

export function ClientLogout({ compact = false }: { compact?: boolean }) {
  return (
    <Button
      type="button"
      variant={compact ? "ghost" : "secondary"}
      size="md"
      onClick={() => {
        void signOut({ callbackUrl: "/login" });
      }}
    >
      {fr.clientApp.common.logout}
    </Button>
  );
}
