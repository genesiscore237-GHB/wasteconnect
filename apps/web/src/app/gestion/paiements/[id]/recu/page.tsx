import { notFound } from "next/navigation";
import { PaymentReceipt } from "@/components/payment-receipt";

export default async function PaymentReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return <PaymentReceipt id={id} />;
}
