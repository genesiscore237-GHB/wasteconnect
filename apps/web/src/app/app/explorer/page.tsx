import { Explorer } from "@/components/app/explorer";

export default async function ExplorerPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const initialTab = params.tab === "offres" ? "offres" : "besoins";
  return <Explorer initialTab={initialTab} />;
}
