import { notFound } from "next/navigation";
import { ClientRequestDetail } from "@/components/client-app/client-request-detail";

export default async function ClientRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return <ClientRequestDetail id={id} />;
}
