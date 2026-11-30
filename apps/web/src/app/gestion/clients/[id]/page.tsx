import { redirect } from "next/navigation";
import { can, isRole } from "@wasteconnect/rbac";
import { requireSession } from "@/server/auth/guard";
import { ClientDetail } from "@/components/client-detail";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await requireSession();

  if (!isRole(user.role) || !can(user.role, "clients.read")) {
    redirect("/gestion/clients");
  }

  const canWrite = isRole(user.role) && can(user.role, "clients.write");

  return <ClientDetail id={id} canWrite={canWrite} />;
}
