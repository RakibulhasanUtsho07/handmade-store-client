import type { Metadata } from "next";
import PaymentResult from "@/components/storefront/payment-result";

export const metadata: Metadata = {
  title: "Payment status",
  description: "Check the verified payment status of your Kaaru order.",
};

export default async function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const params = await searchParams;
  return <PaymentResult orderId={params.orderId ?? ""} />;
}
