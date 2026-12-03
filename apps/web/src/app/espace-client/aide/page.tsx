import { Suspense } from "react";
import { ClientHelp } from "@/components/client-app/client-help";
import { LoadingState } from "@/components/client-app/client-ui";

export default function ClientHelpPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ClientHelp />
    </Suspense>
  );
}
