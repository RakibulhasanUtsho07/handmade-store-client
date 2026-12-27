"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  getCustomerOrder,
  OrdersApiError,
  type CustomerOrder,
} from "@/lib/orders-api";

function formatPrice(value: number): string {
  return "৳ " + new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(value);
}

function BrandMark() {
  return (
    <Link className="orders-brand" href="/" aria-label="Kaaru home">
      <span className="orders-brand-symbol" aria-hidden="true"><span /></span>
      <span>kaaru</span>
    </Link>
  );
}

export default function PaymentResult({
  orderId,
}: {
  orderId: string;
}) {
  const [requestResult, setRequestResult] = useState<{
    key: string;
    order: CustomerOrder | null;
    error: string;
    requiresSignIn: boolean;
  } | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const isValidOrderId = /^[0-9a-fA-F]{24}$/.test(orderId);
  const requestKey = orderId + ":" + retryCount;
  const currentResult = requestResult?.key === requestKey ? requestResult : null;
  const isLoading = isValidOrderId && currentResult === null;
  const order = currentResult?.order ?? null;
  const error = isValidOrderId
    ? currentResult?.error ?? ""
    : "The order reference is missing or invalid.";
  const requiresSignIn = currentResult?.requiresSignIn ?? false;

  useEffect(() => {
    if (!isValidOrderId) return;

    const controller = new AbortController();

    getCustomerOrder(orderId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setRequestResult({
            key: requestKey,
            order: result,
            error: "",
            requiresSignIn: false,
          });
        }
      })
      .catch((loadError: unknown) => {
        if (
          controller.signal.aborted ||
          (loadError instanceof Error && loadError.name === "AbortError")
        ) {
          return;
        }

        setRequestResult({
          key: requestKey,
          order: null,
          error:
            loadError instanceof Error
              ? loadError.message
              : "We couldn't verify this payment yet.",
          requiresSignIn:
            loadError instanceof OrdersApiError &&
            (loadError.status === 401 || loadError.status === 403),
        });
      });

    return () => controller.abort();
  }, [isValidOrderId, orderId, requestKey]);

  const paymentStatus = order?.payment.status;
  const isPaid = paymentStatus === "paid";
  const isUnderReview = paymentStatus === "under_review";
  const isFailed = paymentStatus === "failed";

  const title = isPaid
    ? "Payment confirmed."
    : isUnderReview
      ? "A little more checking."
      : isFailed
        ? "Payment not completed."
        : "Let’s check your order.";

  const description = isPaid
    ? "Your payment has been verified by the store. Your order is safely in the Kaaru order journal."
    : isUnderReview
      ? "The payment is being reviewed. The status below comes from the store record, so please check My Orders again before taking another step."
      : isFailed
        ? "The store has not recorded a successful payment for this order. Visit My Orders to see its latest status before trying again."
        : "We have not received a confirmed payment status for this order yet. Check the store record before attempting another payment.";

  const nextStep = isPaid
    ? "Your order is recorded. Follow its progress in My Orders as the maker prepares your piece."
    : isUnderReview
      ? "Give the review time to finish. Check My Orders again before taking any payment action."
      : isFailed
        ? "Open My Orders and confirm the latest record before trying payment again."
        : "A redirect is not proof of payment. Check My Orders before attempting another payment.";

  return (
    <main className="orders-page payment-result-page">
      <div className="orders-announcement">
        <span>KAARU / A HOME FOR HANDMADE</span>
        <p>Good things, made by people.</p>
        <span className="orders-announcement-side">PAYMENT UPDATE</span>
      </div>

      <header className="orders-header">
        <BrandMark />
        <nav className="orders-nav" aria-label="Payment navigation">
          <Link href="/#collection">Shop pieces</Link>
          <Link href="/orders">My orders</Link>
        </nav>
        <div className="orders-header-account">
          <Link className="orders-header-shop" href="/orders">Order journal <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <section className="payment-result-wrap">
        <div className={"payment-result-card" + (isLoading ? " is-loading" : "") + (isPaid ? " is-paid" : "") + (isUnderReview ? " is-review" : "") + (isFailed ? " is-failed" : "")}>
          <span className={"payment-result-symbol" + (isPaid ? " is-success" : "")} aria-hidden="true">
            {isLoading ? "✳" : isPaid ? "✓" : isUnderReview ? "…" : "↗"}
          </span>
          <p className="orders-kicker"><span /> KAARU / PAYMENT STATUS</p>

          {isLoading ? (
            <>
              <h1>Checking your<br /><em>payment.</em></h1>
              <p className="payment-result-description">We’re checking the latest order record with the store.</p>
              <span className="orders-mini-loader" />
            </>
          ) : order ? (
            <>
              <h1>{title.split(" ")[0]}<br /><em>{title.split(" ").slice(1).join(" ")}</em></h1>
              <p className="payment-result-description">{description}</p>

              <div className="payment-result-details">
                <div>
                  <span className="orders-detail-label">ORDER REFERENCE</span>
                  <strong className="orders-mono">#{order.id.toUpperCase()}</strong>
                </div>
                <div>
                  <span className="orders-detail-label">PAYMENT STATUS</span>
                  <strong className={"payment-result-status payment-result-status--" + paymentStatus}>
                    {paymentStatus?.replaceAll("_", " ")}
                  </strong>
                </div>
                <div>
                  <span className="orders-detail-label">ORDER STATUS</span>
                  <strong>{order.status.replaceAll("_", " ")}</strong>
                </div>
                <div>
                  <span className="orders-detail-label">ORDER AMOUNT</span>
                  <strong>{formatPrice(order.payment.amount)}</strong>
                </div>
              </div>

              <div className="payment-result-next-step" role="note">
                <span className="payment-result-next-step-mark" aria-hidden="true">↗</span>
                <div>
                  <span>WHAT TO DO NEXT</span>
                  <p>{nextStep}</p>
                </div>
              </div>

              <p className="payment-result-disclaimer">
                This status is taken from Kaaru’s order API after the payment callback. The callback redirect itself is not treated as proof of payment.
              </p>
              <div className="payment-result-actions">
                <Link className="orders-primary-link" href="/orders">View my orders <span aria-hidden="true">↗</span></Link>
                <Link className="orders-secondary-link" href="/#collection">Continue shopping</Link>
              </div>
            </>
          ) : (
            <>
              <h1>We couldn’t<br /><em>verify it yet.</em></h1>
              <p className="payment-result-description">{error || "The latest payment status is unavailable."}</p>
              {requiresSignIn && (
                <Link className="orders-primary-link" href="/login">Sign in to verify <span aria-hidden="true">↗</span></Link>
              )}
              <p className="payment-result-disclaimer">
                Please don’t pay again until you have checked the order status.
              </p>
              <div className="payment-result-actions">
                <button type="button" className="payment-result-retry" onClick={() => {
                    setRequestResult(null);
                    setRetryCount((value) => value + 1);
                  }}>
                  Check again <span aria-hidden="true">↻</span>
                </button>
                <Link className="orders-secondary-link" href="/orders">Open My Orders</Link>
              </div>
            </>
          )}
        </div>
      </section>

      <footer className="orders-footer">
        <BrandMark />
        <span>© 2026 KAARU</span>
        <Link href="/#top">BACK TO THE STORE ↑</Link>
      </footer>
    </main>
  );
}
