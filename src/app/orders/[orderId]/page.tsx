import type { Metadata } from "next";
import { Suspense } from "react";

import CustomerOrderDetailPage from "@/components/storefront/customer-order-detail-page";

export const metadata: Metadata = {
  title: "Order details",
  description: "View the items, payment record and delivery progress for your Kaaru order.",
};

type OrderDetailRouteProps = {
  params: Promise<{ orderId: string }>;
};

async function OrderDetailContent({ params }: OrderDetailRouteProps) {
  const { orderId } = await params;
  return <CustomerOrderDetailPage key={orderId} orderId={orderId} />;
}

function OrderDetailFallback() {
  return (
    <main className="orders-page">
      <section className="payment-result-wrap">
        <div className="payment-result-card" role="status" aria-live="polite">
          <span className="payment-result-symbol" aria-hidden="true">✳</span>
          <p className="orders-kicker"><span /> KAARU / ORDER DETAILS</p>
          <h1>Gathering your<br /><em>order.</em></h1>
          <p className="payment-result-description">Opening the order record from your customer account.</p>
          <span className="orders-mini-loader" />
        </div>
      </section>
    </main>
  );
}

export default function OrderDetailRoute({ params }: OrderDetailRouteProps) {
  return (
    <Suspense fallback={<OrderDetailFallback />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
