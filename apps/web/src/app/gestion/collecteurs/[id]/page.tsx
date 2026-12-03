import { notFound } from "next/navigation";
import { CollectorDetail } from "@/components/collector-detail";

export default async function CollectorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return <CollectorDetail id={id} />;
}
