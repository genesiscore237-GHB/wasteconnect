import { notFound } from "next/navigation";
import { CollectorMissionDetail } from "@/components/collector-app/collector-mission-detail";

export default async function CollectorMissionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return <CollectorMissionDetail id={id} />;
}
