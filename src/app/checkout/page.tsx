import type { Metadata } from "next";

import CustomerCheckoutPage from "@/components/storefront/customer-checkout-page";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Share your delivery details and complete your Kaaru order securely.",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const params = await searchParams;
  return <CustomerCheckoutPage initialOrderId={params.orderId ?? ""} />;
}
