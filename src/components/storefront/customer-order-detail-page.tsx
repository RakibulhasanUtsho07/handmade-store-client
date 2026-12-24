"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { getCurrentUser, type AuthUser } from "@/lib/auth-api";
import {
  cancelCustomerOrder,
  createCustomerPaymentSession,
  getCustomerOrder,
  getCustomerShipment,
  OrdersApiError,
  type CustomerOrder,
  type CustomerShipment,
} from "@/lib/orders-api";
import type { OrderStatus } from "@/lib/orders-types";
import styles from "./customer-order-detail.module.css";

const priceFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-BD", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const statusLabels: Record<OrderStatus, string> = {
  pending: "Awaiting payment",
  paid: "Payment received",
  approved: "Being prepared",
  completed: "Completed",
  cancelled: "Cancelled",
};

function formatPrice(value: number): string {
  return "৳ " + priceFormatter.format(value);
}

function formatDateTime(value?: string): string {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : dateTimeFormatter.format(date);
}

function formatLabel(value: string): string {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function BrandMark() {
  return (
    <Link className="orders-brand" href="/" aria-label="Kaaru home">
      <span className="orders-brand-symbol" aria-hidden="true"><span /></span>
      <span>kaaru</span>
    </Link>
  );
}

function OrderStatus({ status }: { status: OrderStatus }) {
  return (
    <span className={"orders-status orders-status--" + status}>
      <span aria-hidden="true" />
      {statusLabels[status]}
    </span>
  );
}

function LoadingState() {
  return (
    <div className={styles.stateCard} role="status" aria-live="polite">
      <span className="orders-mini-loader" />
      <p>Gathering the details of your order…</p>
    </div>
  );
}

function ShipmentDetails({
  shipment,
  loading,
  error,
}: {
  shipment: CustomerShipment | null;
  loading: boolean;
  error: string;
}) {
  if (loading) {
    return (
      <div className={styles.shipmentState}>
        <span className="orders-mini-loader" />
        Checking the maker’s latest delivery update…
      </div>
    );
  }

  if (error) {
    return <p className={styles.inlineError} role="alert">{error}</p>;
  }

  if (!shipment) {
    return (
      <div className={styles.shipmentState}>
        <span className={styles.pendingMark} aria-hidden="true">✳</span>
        <div>
          <strong>The maker is getting your parcel ready.</strong>
          <p>Tracking details will appear here once the shipment has been created.</p>
        </div>
      </div>
    );
  }

  const trackingUrl = (() => {
    if (!shipment.trackingUrl) return "";
    try {
      const url = new URL(shipment.trackingUrl);
      return url.protocol === "https:" ? url.toString() : "";
    } catch {
      return "";
    }
  })();

  return (
    <div className={styles.shipmentDetails}>
      <div className={styles.shipmentFacts}>
        <div>
          <span className={styles.label}>DELIVERY PARTNER</span>
          <strong>{shipment.carrier}</strong>
        </div>
        <div>
          <span className={styles.label}>TRACKING NUMBER</span>
          <strong className={styles.reference}>{shipment.trackingNumber}</strong>
        </div>
        <div>
          <span className={styles.label}>ESTIMATED DELIVERY</span>
          <strong>{shipment.estimatedDeliveryAt ? formatDateTime(shipment.estimatedDeliveryAt) : "To be confirmed"}</strong>
        </div>
        <span className={styles.shipmentStatus}>{formatLabel(shipment.status)}</span>
      </div>

      {trackingUrl ? (
        <a className={styles.trackingLink} href={trackingUrl} target="_blank" rel="noopener noreferrer">
          Track with delivery partner <span aria-hidden="true">↗</span>
        </a>
      ) : null}

      <div className={styles.timeline}>
        {shipment.history.map((event, index) => (
          <div className={styles.timelineEvent} key={event.status + event.at + index}>
            <span className={styles.timelineDot} aria-hidden="true" />
            <div>
              <strong>{formatLabel(event.status)}</strong>
              <p>{event.note}</p>
              {event.location ? <span>{event.location}</span> : null}
              <time dateTime={event.at}>{formatDateTime(event.at)}</time>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CustomerOrderDetailPage({ orderId }: { orderId: string }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [orderLoading, setOrderLoading] = useState(true);
  const [orderError, setOrderError] = useState("");
  const [shipment, setShipment] = useState<CustomerShipment | null>(null);
  const [shipmentLoading, setShipmentLoading] = useState(false);
  const [shipmentError, setShipmentError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setCurrentTime(Date.now()), 0);
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        if (currentUser.role !== "customer") {
          setAuthError("Order details are available through the customer account that placed the order.");
          return;
        }
        setUser(currentUser);
      })
      .catch(() => {
        if (active) setAuthError("Sign in with your customer account to view this order.");
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    const controller = new AbortController();

    getCustomerOrder(orderId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setOrder(result);
        setShipment(null);
        setShipmentError("");
        setShipmentLoading(result.payment.status === "paid");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) return;
        setOrderError(
          error instanceof OrdersApiError && error.status === 404
            ? "We couldn't find this order in your account. Check the reference and try again."
            : error instanceof OrdersApiError && error.status === 400
              ? "This order reference is not valid."
              : error instanceof Error
                ? error.message
                : "The order details could not be loaded.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setOrderLoading(false);
      });

    return () => controller.abort();
  }, [user, orderId, retryCount]);

  useEffect(() => {
    if (!order || order.payment.status !== "paid") return;

    const controller = new AbortController();

    getCustomerShipment(order.id, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setShipment(result);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) return;
        if (error instanceof OrdersApiError && error.status === 404) {
          setShipment(null);
          return;
        }
        setShipmentError(error instanceof Error ? error.message : "Delivery updates could not be loaded.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setShipmentLoading(false);
      });

    return () => controller.abort();
  }, [order]);

  const paymentExpiry = order ? new Date(order.expiresAt).getTime() : Number.NaN;
  const hasPendingPayment = order?.status === "pending" && order.payment.status === "pending";
  const canPay = Boolean(
    order &&
    currentTime !== null &&
    hasPendingPayment &&
    Number.isFinite(paymentExpiry) &&
    paymentExpiry > currentTime,
  );
  const paymentExpired = Boolean(
    order &&
    currentTime !== null &&
    hasPendingPayment &&
    Number.isFinite(paymentExpiry) &&
    paymentExpiry <= currentTime,
  );

  function retryOrder() {
    setOrderLoading(true);
    setOrderError("");
    setOrder(null);
    setShipment(null);
    setShipmentError("");
    setShipmentLoading(false);
    setActionError("");
    setRetryCount((value) => value + 1);
  }

  async function handlePayment() {
    if (!order || isPaying || !canPay) return;
    setIsPaying(true);
    setActionError("");

    try {
      const payment = await createCustomerPaymentSession(order.id);
      const destination = new URL(payment.gatewayPageUrl);
      if (destination.protocol !== "https:") {
        throw new Error("The payment provider returned an invalid secure checkout link.");
      }
      window.location.assign(destination.toString());
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Payment could not be started. Please try again.");
      setIsPaying(false);
    }
  }

  async function handleCancel() {
    if (!order || isCancelling || order.status !== "pending") return;
    if (!window.confirm("Cancel this pending order? This action cannot be undone.")) return;

    setIsCancelling(true);
    setActionError("");
    try {
      const updated = await cancelCustomerOrder(order.id);
      setOrder(updated);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "This order could not be cancelled. Please try again.");
    } finally {
      setIsCancelling(false);
    }
  }

  const placedAt = order?.statusHistory[0]?.at;

  return (
    <main className={"orders-page " + styles.page}>
      <div className="orders-announcement">
        <span>KAARU / A HOME FOR HANDMADE</span>
        <p>Good things, made by people.</p>
        <span className="orders-announcement-side">ORDER DETAILS</span>
      </div>

      <header className="orders-header">
        <BrandMark />
        <nav className="orders-nav" aria-label="Order details navigation">
          <Link href="/#collection">Shop pieces</Link>
          <Link href="/orders">My orders</Link>
        </nav>
        <div className="orders-header-account">
          {user ? <span>{user.name}</span> : <Link href="/login">Sign in</Link>}
          <Link className="orders-header-shop" href="/orders">Back to orders <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <section className={styles.hero}>
        <div>
          <p className="orders-kicker"><span /> YOUR KAARU ORDER</p>
          <h1>One order,<br /><em>every detail.</em></h1>
          <p className={styles.heroDescription}>
            A clear record of the pieces you chose, the payment and every delivery update shared by the maker.
          </p>
        </div>
        <div className={styles.heroNote}>
          <span aria-hidden="true">✳</span>
          <p>MADE WITH CARE.<br /><em>FOLLOWED WITH CARE.</em></p>
          <small>KAARU / CUSTOMER JOURNAL</small>
        </div>
      </section>

      <section className={styles.content}>
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link><span>/</span><Link href="/orders">My orders</Link><span>/</span><span>Order details</span>
        </div>

        {authLoading || (user && orderLoading) ? (
          <LoadingState />
        ) : authError ? (
          <div className={styles.stateCard}>
            <span className={styles.stateMark} aria-hidden="true">✳</span>
            <p className="orders-kicker">YOUR ORDER JOURNAL</p>
            <h2>This order belongs to a customer account.</h2>
            <p>{authError}</p>
            <Link className={styles.primaryLink} href="/login">Sign in to continue <span>↗</span></Link>
          </div>
        ) : orderError || !order ? (
          <div className={styles.stateCard} role="alert">
            <span className={styles.stateMark} aria-hidden="true">↻</span>
            <p className="orders-kicker">ORDER NOT AVAILABLE</p>
            <h2>We couldn’t open this order.</h2>
            <p>{orderError || "The requested order is not available in your account."}</p>
            <div className={styles.stateActions}>
              <button type="button" onClick={retryOrder}>Try again <span>↻</span></button>
              <Link className={styles.secondaryLink} href="/orders">Return to my orders</Link>
            </div>
          </div>
        ) : (
          <>
            <div className={styles.orderHeading}>
              <div>
                <p className="orders-kicker">ORDER REFERENCE</p>
                <h2 className={styles.orderNumber}>#{order.id.toUpperCase()}</h2>
                <p className={styles.placedAt}>Placed {formatDateTime(placedAt)}</p>
              </div>
              <OrderStatus status={order.status} />
            </div>

            {(canPay || paymentExpired || order.status === "pending") ? (
              <div className={styles.actionBar}>
                <div>
                  <strong>{canPay ? "Your pieces are reserved." : paymentExpired ? "The payment window has passed." : "This order is awaiting an update."}</strong>
                  <p>{canPay ? "Complete payment to confirm your order with the maker." : paymentExpired ? "The payment window has expired. Check the latest order status before taking another step." : "You can review the payment deadline and cancel this pending order."}</p>
                </div>
                <div className={styles.actions}>
                  {canPay ? (
                    <button className={styles.primaryButton} type="button" onClick={() => void handlePayment()} disabled={isPaying}>
                      {isPaying ? "Connecting…" : "Continue payment"} <span>↗</span>
                    </button>
                  ) : null}
                  {order.status === "pending" ? (
                    <button className={styles.cancelButton} type="button" onClick={() => void handleCancel()} disabled={isCancelling}>
                      {isCancelling ? "Cancelling…" : "Cancel order"}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {actionError ? <p className={styles.inlineError} role="alert">{actionError}</p> : null}

            <div className={styles.grid}>
              <div className={styles.mainColumn}>
                <section className={styles.panel}>
                  <div className={styles.panelHeading}>
                    <div><span className={styles.label}>THE ORDER</span><h3>Your chosen pieces.</h3></div>
                    <span className={styles.itemCount}>{order.items.reduce((sum, item) => sum + item.quantity, 0)} pieces</span>
                  </div>
                  <div className={styles.items}>
                    {order.items.map((item, index) => (
                      <div className={styles.item} key={item.productId}>
                        <span className={styles.itemIndex}>{String(index + 1).padStart(2, "0")}</span>
                        <div className={styles.itemCopy}>
                          <strong>{item.name}</strong>
                          <span>{item.quantity} × {formatPrice(item.price)}</span>
                        </div>
                        <strong className={styles.itemTotal}>{formatPrice(item.price * item.quantity)}</strong>
                      </div>
                    ))}
                  </div>
                  <div className={styles.totalRow}><span>Order total</span><strong>{formatPrice(order.total)}</strong></div>
                </section>

                <section className={styles.panel}>
                  <div className={styles.panelHeading}>
                    <div><span className={styles.label}>ORDER PROGRESS</span><h3>Every step, recorded.</h3></div>
                    <span className={styles.itemCount}>{order.statusHistory.length} updates</span>
                  </div>
                  <div className={styles.timeline}>
                    {order.statusHistory.map((event, index) => (
                      <div className={styles.timelineEvent} key={event.status + event.at + index}>
                        <span className={styles.timelineDot} aria-hidden="true" />
                        <div>
                          <strong>{statusLabels[event.status]}</strong>
                          {event.note ? <p>{event.note}</p> : null}
                          <time dateTime={event.at}>{formatDateTime(event.at)}</time>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {(order.payment.status === "paid" || order.status === "approved" || order.status === "completed") ? (
                  <section className={styles.panel}>
                    <div className={styles.panelHeading}>
                      <div><span className={styles.label}>DELIVERY JOURNEY</span><h3>From the maker to you.</h3></div>
                      {shipment ? <span className={styles.itemCount}>{formatLabel(shipment.status)}</span> : null}
                    </div>
                    <ShipmentDetails shipment={shipment} loading={shipmentLoading} error={shipmentError} />
                  </section>
                ) : null}
              </div>

              <aside className={styles.sideColumn}>
                <section className={styles.panel}>
                  <span className={styles.label}>PAYMENT</span>
                  <h3 className={styles.sideTitle}>Payment record.</h3>
                  <div className={styles.paymentStatus}>
                    <span className="orders-detail-label">PAYMENT STATUS</span>
                    <strong className={"orders-payment-status orders-payment-status--" + order.payment.status}>{formatLabel(order.payment.status)}</strong>
                  </div>
                  <div className={styles.sideFact}>
                    <span>Payment amount</span><strong>{formatPrice(order.payment.amount)}</strong>
                  </div>
                  <div className={styles.sideFact}>
                    <span>Currency</span><strong>{order.payment.currency}</strong>
                  </div>
                  <div className={styles.sideFact}>
                    <span>Transaction reference</span><strong className={styles.reference}>{order.payment.transactionId}</strong>
                  </div>
                  {order.status === "pending" ? (
                    <div className={styles.sideFact}>
                      <span>Payment deadline</span><strong>{formatDateTime(order.expiresAt)}</strong>
                    </div>
                  ) : null}
                </section>

                <section className={styles.panel}>
                  <span className={styles.label}>DELIVERY ADDRESS</span>
                  <h3 className={styles.sideTitle}>Where it’s going.</h3>
                  <p className={styles.address}>{order.address}</p>
                  <div className={styles.sideFact}>
                    <span>Contact number</span><strong>{order.phone}</strong>
                  </div>
                </section>

                <section className={styles.helpNote}>
                  <span aria-hidden="true">✳</span>
                  <strong>Need a hand?</strong>
                  <p>Keep this order reference ready when contacting the store team about your purchase.</p>
                  <span className={styles.reference}>#{order.id.toUpperCase()}</span>
                </section>
              </aside>
            </div>
          </>
        )}
      </section>

      <footer className="orders-footer">
        <BrandMark />
        <span>© 2026 KAARU</span>
        <Link href="/orders">BACK TO MY ORDERS ↑</Link>
      </footer>
    </main>
  );
}
