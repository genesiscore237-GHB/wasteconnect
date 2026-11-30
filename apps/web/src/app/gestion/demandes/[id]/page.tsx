import { redirect } from "next/navigation";
import { can, isRole } from "@wasteconnect/rbac";
import { requireSession } from "@/server/auth/guard";
import { RequestDetail } from "@/components/request-detail";

export const dynamic = "force-dynamic";

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await requireSession();

  if (!isRole(user.role) || !can(user.role, "requests.read.all")) {
    redirect("/gestion/demandes");
  }

  const canManage =
    isRole(user.role) &&
    can(user.role, "requests.qualify") &&
    can(user.role, "quotes.write");

  return <RequestDetail id={id} canManage={canManage} />;
}
