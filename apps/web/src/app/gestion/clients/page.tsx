import { redirect } from "next/navigation";
import { can, isRole } from "@wasteconnect/rbac";
import { requireSession } from "@/server/auth/guard";
import { ClientsManager } from "@/components/clients-manager";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const { user } = await requireSession();

  if (!isRole(user.role) || !can(user.role, "clients.read")) {
    redirect("/gestion");
  }

  const canWrite = isRole(user.role) && can(user.role, "clients.write");

  return <ClientsManager canWrite={canWrite} />;
}
