import type { Metadata } from "next";
import { Suspense } from "react";

import CustomerCheckoutPage from "@/components/storefront/customer-checkout-page";
import { ShoppingPageFallback } from "@/components/storefront/customer-shopping-chrome";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Share your delivery details and complete your Kaaru order securely.",
};

type CheckoutPageProps = {
  searchParams: Promise<{ orderId?: string }>;
};

async function CheckoutPageContent({ searchParams }: CheckoutPageProps) {
  const params = await searchParams;
  return <CustomerCheckoutPage initialOrderId={params.orderId ?? ""} />;
}

export default function CheckoutPage({ searchParams }: CheckoutPageProps) {
  return (
    <Suspense
      fallback={
        <ShoppingPageFallback
          note="THE LAST DETAILS BEFORE A GOOD THING COMES HOME."
          message="Preparing your checkout…"
        />
      }
    >
      <CheckoutPageContent searchParams={searchParams} />
    </Suspense>
  );
}
