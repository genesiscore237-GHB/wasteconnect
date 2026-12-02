import { notFound } from "next/navigation";
import { ProposalForm } from "@/components/app/proposal-form";
import { getListing } from "@/lib/demo";

export default async function ProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = getListing(id);
  if (!listing) notFound();
  return <ProposalForm listing={listing} />;
}
