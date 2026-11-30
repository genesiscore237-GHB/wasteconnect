import { redirect } from "next/navigation";
import { can, isRole } from "@wasteconnect/rbac";
import { requireSession } from "@/server/auth/guard";
import { RequestsManager } from "@/components/requests-manager";

export const dynamic = "force-dynamic";

export default async function RequestsPage() {
  const { user } = await requireSession();

  if (!isRole(user.role) || !can(user.role, "requests.read.all")) {
    redirect("/gestion");
  }

  const canCreate = isRole(user.role) && can(user.role, "requests.create.assisted");

  return <RequestsManager canCreate={canCreate} />;
}
