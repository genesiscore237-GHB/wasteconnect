import { redirect } from "next/navigation";
import { can, isRole } from "@wasteconnect/rbac";
import { requireSession } from "@/server/auth/guard";
import { ReferentialsManager } from "@/components/referentials-manager";

export const dynamic = "force-dynamic";

export default async function ReferentialsPage() {
  const { user } = await requireSession();

  if (!isRole(user.role) || !can(user.role, "referentials.read")) {
    redirect("/gestion");
  }

  const canWrite = isRole(user.role) && can(user.role, "settings.write");

  return <ReferentialsManager canWrite={canWrite} />;
}
