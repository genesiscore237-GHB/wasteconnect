import { NeedForm } from "@/components/app/need-form";

export default async function NeedPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  return <NeedForm initialNeed={params.type} />;
}
