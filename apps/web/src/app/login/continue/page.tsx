import { redirect } from "next/navigation";
import { canAccessAnyBackoffice } from "@wasteconnect/rbac";
import { requireSession } from "@/server/auth/guard";

export const dynamic = "force-dynamic";

export default async function LoginContinuePage() {
  const { roles } = await requireSession();
  if (roles.includes("collector")) {
    redirect("/espace-collecteur");
  }
  redirect(canAccessAnyBackoffice(roles) ? "/gestion" : "/espace-client");
}
