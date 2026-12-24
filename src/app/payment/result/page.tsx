import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentResult from "@/components/storefront/payment-result";

export const metadata: Metadata = {
  title: "Payment status",
  description: "Check the verified payment status of your Kaaru order.",
};

function PaymentResultFallback() {
  return (
    <main className="orders-page payment-result-page">
      <section className="payment-result-wrap">
        <div className="payment-result-card" role="status" aria-live="polite">
          <span className="payment-result-symbol" aria-hidden="true">✳</span>
          <p className="orders-kicker"><span /> KAARU / PAYMENT STATUS</p>
          <h1>Checking your<br /><em>payment.</em></h1>
          <p className="payment-result-description">
            Preparing your order status from the store record.
          </p>
          <span className="orders-mini-loader" />
        </div>
      </section>
    </main>
  );
}

async function PaymentResultContent({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const params = await searchParams;
  return <PaymentResult orderId={params.orderId ?? ""} />;
}

export default function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  return (
    <Suspense fallback={<PaymentResultFallback />}>
      <PaymentResultContent searchParams={searchParams} />
    </Suspense>
  );
}
