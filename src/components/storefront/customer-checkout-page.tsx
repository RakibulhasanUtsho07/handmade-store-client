"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import { AuthApiError, getCurrentUser } from "@/lib/auth-api";
import {
  getCustomerCart,
  checkoutCustomerCart,
  ShoppingApiError,
  type CustomerCart,
} from "@/lib/customer-shopping-api";
import {
  createCustomerPaymentSession,
  getCustomerOrder,
  OrdersApiError,
  type CustomerOrder,
} from "@/lib/orders-api";
import { ShoppingChrome } from "./customer-shopping-chrome";
import styles from "./customer-shopping.module.css";

const money = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2,
});

function formatPrice(value: number): string {
  return "৳ " + money.format(value);
}

function CheckoutSkeleton() {
  return (
    <div className={styles.loadingState} aria-live="polite">
      <span><span className={styles.loadingDot} /> Preparing your checkout…</span>
    </div>
  );
}

function OrderComplete({
  order,
  paymentError,
  isStartingPayment,
  onPay,
}: {
  order: CustomerOrder;
  paymentError: string;
  isStartingPayment: boolean;
  onPay: () => void;
}) {
  const isPaid = order.payment.status === "paid";
  const isUnderReview = order.payment.status === "under_review";
  const isRefundDue = order.payment.status === "refund_due";
  const isRefunded = order.payment.status === "refunded";
  const isPaymentFailed = order.payment.status === "failed";
  const canStartPayment = order.status === "pending" && order.payment.status === "pending";

  return (
    <div className={styles.orderComplete}>
      <span className={styles.completeSymbol} aria-hidden="true">{isPaid ? "✓" : isUnderReview ? "…" : isRefunded ? "↗" : "✳"}</span>
      <p className={styles.kicker + " " + styles.centeredKicker}>YOUR ORDER IS IN THE JOURNAL</p>
      <h2>
        {isPaid
          ? "That’s safely on its way."
          : isUnderReview
            ? "A little more checking."
            : isRefundDue
              ? "A refund is being arranged."
              : isRefunded
                ? "The payment has been returned."
                : isPaymentFailed
                  ? "Payment wasn’t completed."
                  : canStartPayment
                    ? "One lovely step away."
                    : "Your order status has changed."}
      </h2>
      <p>
        {isPaid
          ? "Your payment has been verified. You can follow the order and delivery updates from My Orders."
          : isUnderReview
            ? "The payment has been received for review. Please check its status in My Orders before taking another payment step."
            : isRefundDue
              ? "The store has recorded a refund due for this order. Open My Orders for the latest refund and order updates."
              : isRefunded
                ? "The store has recorded the refund. You can review the final order and payment history from My Orders."
                : isPaymentFailed
                  ? "The store has recorded an unsuccessful payment. Review your order history before starting another order."
                  : canStartPayment
                    ? "Your order has been created and its pieces are reserved. Complete the secure payment step to confirm it with the maker."
                    : "The order is no longer waiting for payment. Check My Orders for the latest details."}
      </p>
      <span className={styles.orderReference}>ORDER #{order.id.toUpperCase()}</span>

      {paymentError && canStartPayment && (
        <p className={styles.inlineError} role="alert">{paymentError}</p>
      )}

      <div className={styles.completeActions}>
        {canStartPayment && (
          <button className={styles.primaryButton} type="button" disabled={isStartingPayment} onClick={onPay}>
            {isStartingPayment ? "Connecting to payment…" : "Continue to secure payment"} <span>↗</span>
          </button>
        )}
        <Link className={styles.secondaryButton} href="/orders">View my orders</Link>
        <Link className={styles.secondaryButton} href="/products">Continue shopping</Link>
      </div>
      <p className={styles.fieldHint}>The order reference is yours to keep. Payment status is confirmed by Kaaru’s order record, not by a redirect alone.</p>
    </div>
  );
}

export default function CustomerCheckoutPage({
  initialOrderId,
}: {
  initialOrderId: string;
}) {
  const [cart, setCart] = useState<CustomerCart | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CustomerOrder | null>(null);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStartingPayment, setIsStartingPayment] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    getCurrentUser()
      .then((user) => {
        if (controller.signal.aborted) return;
        if (user.role !== "customer") {
          setAuthError("Checkout is available with a customer account.");
          setIsLoading(false);
          return;
        }

        if (initialOrderId) {
          if (!/^[0-9a-fA-F]{24}$/.test(initialOrderId)) {
            setLoadError("This order reference is not valid.");
            setIsLoading(false);
            return;
          }
          return getCustomerOrder(initialOrderId, controller.signal).then((order) => {
            if (!controller.signal.aborted) {
              setCreatedOrder(order);
              setIsLoading(false);
            }
          });
        }

        return getCustomerCart(controller.signal).then((result) => {
          if (!controller.signal.aborted) {
            setCart(result);
            setIsLoading(false);
          }
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) return;
        if (
          (error instanceof AuthApiError || error instanceof ShoppingApiError || error instanceof OrdersApiError) &&
          (error.status === 401 || error.status === 403)
        ) {
          setRequiresSignIn(true);
        }
        setLoadError(error instanceof Error ? error.message : "Checkout could not be prepared.");
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [initialOrderId]);

  async function beginPayment(orderId: string) {
    if (isStartingPayment) return;
    setIsStartingPayment(true);
    setPaymentError("");
    try {
      const session = await createCustomerPaymentSession(orderId);
      const gatewayUrl = new URL(session.gatewayPageUrl);
      if (gatewayUrl.protocol !== "https:") {
        throw new Error("The payment provider returned an invalid secure checkout link.");
      }
      window.location.assign(gatewayUrl.toString());
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : "Secure payment could not be started. Your order is still saved.");
      setIsStartingPayment(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || !cart || cart.items.length === 0) return;

    setIsSubmitting(true);
    setFormError("");
    setPaymentError("");

    try {
      const order = await checkoutCustomerCart({
        address: address.trim(),
        phone: phone.trim(),
      });

      setCreatedOrder(order);
      window.history.replaceState(null, "", "/checkout?orderId=" + encodeURIComponent(order.id));
      await beginPayment(order.id);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Your order could not be placed. Please review your details and try again.");
      setIsSubmitting(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  const hasUnavailableItems = Boolean(cart?.items.some((item) => item.availability !== "available" || !item.product));
  const canSubmit = Boolean(cart && cart.items.length > 0 && !hasUnavailableItems);

  return (
    <ShoppingChrome note="THE LAST DETAILS BEFORE A GOOD THING COMES HOME.">
      <section className={styles.content}>
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link><span>/</span><Link href="/cart">Your bag</Link><span>/</span><span>Checkout</span>
        </div>

        <div className={styles.introRow}>
          <div>
            <p className={styles.kicker}>A FEW LAST DETAILS</p>
            <h1 className={styles.title}>Let’s make it<br /><em>yours.</em></h1>
          </div>
          <p className={styles.subtitle}>
            Share where your pieces should find you. Your order is saved first; payment is then completed on the secure provider page.
          </p>
        </div>

        {isLoading ? (
          <CheckoutSkeleton />
        ) : authError || requiresSignIn ? (
          <div className={styles.accessState}>
            <span className={styles.emptyMark} aria-hidden="true">✳</span>
            <h2>A customer account comes first.</h2>
            <p>{authError || "Sign in with your customer account to continue to checkout."}</p>
            <Link className={styles.primaryButton} href={"/login?next=" + encodeURIComponent(initialOrderId && /^[0-9a-fA-F]{24}$/.test(initialOrderId) ? "/checkout?orderId=" + initialOrderId : "/checkout")}>Sign in to continue <span>↗</span></Link>
          </div>
        ) : loadError ? (
          <div className={styles.accessState} role="alert">
            <span className={styles.emptyMark} aria-hidden="true">↻</span>
            <h2>We couldn’t prepare checkout.</h2>
            <p>{loadError}</p>
            <Link className={styles.secondaryButton} href="/cart">Return to your bag</Link>
          </div>
        ) : createdOrder ? (
          <OrderComplete
            order={createdOrder}
            paymentError={paymentError}
            isStartingPayment={isStartingPayment}
            onPay={() => { if (createdOrder) void beginPayment(createdOrder.id); }}
          />
        ) : !cart || cart.items.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyMark} aria-hidden="true">✳</span>
            <h2>Your bag is waiting for a piece.</h2>
            <p>There is nothing to check out just yet. Find something made with care and it will appear here.</p>
            <Link className={styles.secondaryButton} href="/products">Browse the collection <span>↗</span></Link>
          </div>
        ) : (
          <>
            {hasUnavailableItems && (
              <p className={styles.inlineError} role="alert">
                Your bag has a piece that is no longer available in the selected quantity. Return to your bag to make an adjustment before placing the order.
              </p>
            )}
            {formError && <p className={styles.inlineError} role="alert">{formError}</p>}

            <div className={styles.checkoutLayout}>
              <form className={styles.formPanel} onSubmit={handleSubmit}>
                <p className={styles.kicker}>DELIVERY DETAILS</p>
                <h2 className={styles.formHeading}>Where should the maker send it?</h2>
                <p className={styles.formIntro}>Use a complete address and a number the delivery partner can reach. You can review the details before placing your order.</p>

                <div className={styles.field}>
                  <label htmlFor="delivery-address">Delivery address</label>
                  <textarea
                    className={styles.textarea}
                    id="delivery-address"
                    name="address"
                    autoComplete="street-address"
                    placeholder="House, road, area, city and any helpful directions"
                    minLength={5}
                    maxLength={500}
                    required
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                  />
                  <span className={styles.fieldHint}>Include the area, city and a nearby landmark where useful.</span>
                </div>

                <div className={styles.field}>
                  <label htmlFor="delivery-phone">Contact number</label>
                  <input
                    className={styles.input}
                    id="delivery-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+880 1XXX-XXXXXX"
                    minLength={7}
                    maxLength={20}
                    pattern="^\+?[0-9](?:[0-9]|\s|\(|\)|-)*$"
                    title="Enter a valid phone number."
                    required
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                  <span className={styles.fieldHint}>The maker or delivery partner may use this number to coordinate delivery.</span>
                </div>

                <div className={styles.secureNote}>
                  <span aria-hidden="true">✳</span>
                  <div>
                    <strong>Your payment is handled separately.</strong>
                    Kaaru creates the order first, then opens the payment provider’s secure checkout. Your order status is updated only after the server verifies the payment.
                  </div>
                </div>

                <button className={styles.primaryButton} type="submit" disabled={!canSubmit || isSubmitting}>
                  {isSubmitting ? "Saving your order…" : "Place order & continue to payment"} <span>↗</span>
                </button>
                <Link className={styles.secondaryButton} href="/cart">Return to your bag</Link>
              </form>

              <aside className={styles.checkoutAside}>
                <p className={styles.summaryEyebrow}>A FINAL LOOK</p>
                <h2 className={styles.checkoutAsideTitle}>Your chosen pieces.</h2>
                <div className={styles.summaryItems}>
                  {cart.items.map((item) => {
                    const product = item.product;
                    if (!product) return null;
                    return (
                      <div className={styles.summaryItem} key={item.productId}>
                        <div className={styles.summaryThumb}>
                          <Image src={product.imageUrl} alt={product.name} fill unoptimized sizes="55px" />
                        </div>
                        <div className={styles.summaryItemCopy}>
                          <strong>{product.name}</strong>
                          <span>{item.quantity} {item.quantity === 1 ? "piece" : "pieces"}</span>
                        </div>
                        <strong className={styles.summaryItemPrice}>{formatPrice(product.price * item.quantity)}</strong>
                      </div>
                    );
                  })}
                </div>
                <div className={styles.summaryRow}>
                  <span>{cart.itemCount} {cart.itemCount === 1 ? "piece" : "pieces"}</span>
                  <strong>{formatPrice(cart.subtotal)}</strong>
                </div>
                <div className={styles.summaryRow}>
                  <span>Delivery</span>
                  <strong>Arranged by the maker</strong>
                </div>
                <div className={styles.summaryTotal}>
                  <span>Items subtotal</span>
                  <strong>{formatPrice(cart.subtotal)}</strong>
                </div>
                <p className={styles.summaryFootnote}>Only available pieces can be checked out. The order is tied to one independent maker.</p>
              </aside>
            </div>
          </>
        )}
      </section>
    </ShoppingChrome>
  );
}
