"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { getCurrentUser, logoutCurrentUser, type AuthUser } from "@/lib/auth-api";
import {
  cancelCustomerOrder,
  createCustomerPaymentSession,
  getCustomerShipment,
  listCustomerOrders,
  OrdersApiError,
  type CustomerOrder,
  type CustomerShipment,
} from "@/lib/orders-api";
import type { OrderStatus } from "@/lib/orders-types";

const PAGE_SIZE = 12;

const priceFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-BD", {
  day: "numeric",
  month: "short",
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

const filterOptions: Array<{ label: string; value: OrderStatus | "all" }> = [
  { label: "All orders", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Paid", value: "paid" },
  { label: "Approved", value: "approved" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

function formatPrice(value: number): string {
  return "৳ " + priceFormatter.format(value);
}

function formatDate(value?: string): string {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : dateFormatter.format(date);
}

function formatDateTime(value?: string): string {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not available" : dateTimeFormatter.format(date);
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

function LoadingOrderCards() {
  return (
    <div className="orders-list" aria-busy="true" aria-label="Loading orders">
      {Array.from({ length: 3 }, (_, index) => (
        <div className="orders-skeleton" key={index}>
          <div className="orders-skeleton-line orders-skeleton-line--short" />
          <div className="orders-skeleton-line" />
          <div className="orders-skeleton-line orders-skeleton-line--medium" />
        </div>
      ))}
    </div>
  );
}

function EmptyOrders({ filtered }: { filtered: boolean }) {
  return (
    <div className="orders-empty">
      <span className="orders-empty-mark" aria-hidden="true">✳</span>
      <p className="orders-kicker">A LITTLE SPACE FOR SOMETHING GOOD</p>
      <h2>{filtered ? "Nothing in this chapter." : "Your first order starts here."}</h2>
      <p>
        {filtered
          ? "There are no orders with this status. Try another filter to see the rest of your order history."
          : "When you find a handmade piece that feels right, your order details will be gathered here."}
      </p>
      <Link className="orders-primary-link" href="/#collection">
        Explore the collection <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}

function ShipmentPanel({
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
      <div className="orders-shipment-state" aria-live="polite">
        <span className="orders-mini-loader" />
        Looking for tracking updates…
      </div>
    );
  }

  if (error) {
    return <p className="orders-inline-error">{error}</p>;
  }

  if (!shipment) {
    return (
      <div className="orders-shipment-state">
        <span className="orders-shipment-pending" aria-hidden="true">✳</span>
        <div>
          <strong>Tracking details are not available yet.</strong>
          <p>The maker will add shipment information once your piece is on its way.</p>
        </div>
      </div>
    );
  }

  const safeTrackingUrl = (() => {
    if (!shipment.trackingUrl) return "";
    try {
      const url = new URL(shipment.trackingUrl);
      return url.protocol === "https:" ? url.toString() : "";
    } catch {
      return "";
    }
  })();

  return (
    <div className="orders-shipment">
      <div className="orders-shipment-summary">
        <div>
          <span className="orders-detail-label">DELIVERY PARTNER</span>
          <strong>{shipment.carrier}</strong>
        </div>
        <div>
          <span className="orders-detail-label">TRACKING NUMBER</span>
          <strong className="orders-mono">{shipment.trackingNumber}</strong>
        </div>
        <div>
          <span className="orders-detail-label">ESTIMATED DELIVERY</span>
          <strong>{formatDate(shipment.estimatedDeliveryAt)}</strong>
        </div>
        <span className={"orders-shipment-status orders-shipment-status--" + shipment.status}>
          {formatLabel(shipment.status)}
        </span>
      </div>

      {safeTrackingUrl && (
        <a className="orders-tracking-link" href={safeTrackingUrl} target="_blank" rel="noreferrer">
          Track with carrier <span aria-hidden="true">↗</span>
        </a>
      )}

      <div className="orders-timeline">
        {shipment.history.map((event, index) => (
          <div className="orders-timeline-event" key={event.status + event.at + index}>
            <span className="orders-timeline-dot" aria-hidden="true" />
            <div>
              <strong>{formatLabel(event.status)}</strong>
              <p>{event.note}</p>
              {event.location && <span>{event.location}</span>}
              <time dateTime={event.at}>{formatDateTime(event.at)}</time>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrderCard({
  order,
  now,
  index,
  expanded,
  onToggle,
  onPay,
  onCancel,
  isPaying,
  isCancelling,
  actionError,
  shipment,
  shipmentLoading,
  shipmentError,
}: {
  order: CustomerOrder;
  now: number | null;
  index: number;
  expanded: boolean;
  onToggle: () => void;
  onPay: () => void;
  onCancel: () => void;
  isPaying: boolean;
  isCancelling: boolean;
  actionError: string;
  shipment: CustomerShipment | null;
  shipmentLoading: boolean;
  shipmentError: string;
}) {
  const placedAt = order.statusHistory[0]?.at;
  const expiresAtTimestamp = new Date(order.expiresAt).getTime();
  const hasPendingPayment =
    order.status === "pending" && order.payment.status === "pending";
  const canPay =
    now !== null &&
    hasPendingPayment &&
    Number.isFinite(expiresAtTimestamp) &&
    expiresAtTimestamp > now;
  const isExpired =
    now !== null &&
    hasPendingPayment &&
    Number.isFinite(expiresAtTimestamp) &&
    expiresAtTimestamp <= now;
  const canCancel = order.status === "pending";
  const totalQuantity = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <article className={"orders-card" + (expanded ? " is-expanded" : "")}>
      <div className="orders-card-head">
        <div>
          <span className="orders-card-index">ORDER {String(index + 1).padStart(2, "0")}</span>
          <p className="orders-card-date">Placed {formatDate(placedAt)}</p>
          <Link className="orders-order-link" href={"/orders/" + order.id}>
            Order #{order.id.slice(-8).toUpperCase()} <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <OrderStatus status={order.status} />
      </div>

      <div className="orders-card-main">
        <div className="orders-card-items">
          {order.items.slice(0, 2).map((item, itemIndex) => (
            <div className="orders-card-item" key={item.productId}>
              <span className="orders-item-index">{String(itemIndex + 1).padStart(2, "0")}</span>
              <div>
                <strong>{item.name}</strong>
                <span>{item.quantity} {item.quantity === 1 ? "piece" : "pieces"} · {formatPrice(item.price)} each</span>
              </div>
            </div>
          ))}
          {order.items.length > 2 && (
            <span className="orders-more-items">+ {order.items.length - 2} more {order.items.length - 2 === 1 ? "item" : "items"}</span>
          )}
        </div>

        <div className="orders-card-total">
          <span className="orders-detail-label">ORDER TOTAL</span>
          <strong>{formatPrice(order.total)}</strong>
          <span>{totalQuantity} {totalQuantity === 1 ? "item" : "items"}</span>
        </div>
      </div>

      <div className="orders-card-foot">
        <div className="orders-payment-meta">
          <span className="orders-detail-label">PAYMENT</span>
          <strong className={"orders-payment-status orders-payment-status--" + order.payment.status}>
            {formatLabel(order.payment.status)}
          </strong>
        </div>

        <div className="orders-card-actions">
          {canPay && (
            <button className="orders-pay-button" type="button" onClick={onPay} disabled={isPaying}>
              {isPaying ? "Connecting…" : "Continue payment"}
              <span aria-hidden="true">↗</span>
            </button>
          )}
          {isExpired && <span className="orders-expired-note">Payment window passed</span>}
          {canCancel && (
            <button className="orders-cancel-button" type="button" onClick={onCancel} disabled={isCancelling}>
              {isCancelling ? "Cancelling…" : "Cancel order"}
            </button>
          )}
          <button className="orders-details-button" type="button" onClick={onToggle} aria-expanded={expanded}>
            {expanded ? "Close details" : "View details"}
            <span aria-hidden="true">{expanded ? "−" : "+"}</span>
          </button>
        </div>
      </div>

      {actionError && <p className="orders-action-error" role="alert">{actionError}</p>}

      {expanded && (
        <div className="orders-expanded">
          <div className="orders-expanded-heading">
            <div>
              <span className="orders-kicker">THE DETAILS</span>
              <h3>A closer look at this order.</h3>
            </div>
            <Link className="orders-order-reference orders-order-reference-link" href={"/orders/" + order.id}>
              Open full order <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="orders-detail-grid">
            <section className="orders-detail-block orders-detail-block--wide">
              <span className="orders-detail-label">YOUR PIECES</span>
              <div className="orders-line-items">
                {order.items.map((item) => (
                  <div className="orders-line-item" key={item.productId}>
                    <div>
                      <strong>{item.name}</strong>
                      <span>Qty. {item.quantity}</span>
                    </div>
                    <strong>{formatPrice(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>
              <div className="orders-subtotal-line">
                <span>Total paid / due</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </section>

            <section className="orders-detail-block">
              <span className="orders-detail-label">DELIVERY ADDRESS</span>
              <p>{order.address}</p>
              <span className="orders-detail-label orders-detail-label--spaced">CONTACT NUMBER</span>
              <p>{order.phone}</p>
            </section>

            <section className="orders-detail-block">
              <span className="orders-detail-label">PAYMENT REFERENCE</span>
              <p className="orders-mono">{order.payment.transactionId}</p>
              <span className="orders-detail-label orders-detail-label--spaced">PAYMENT METHOD</span>
              <p>SSLCommerz · {order.payment.currency}</p>
              {order.status === "pending" && (
                <>
                  <span className="orders-detail-label orders-detail-label--spaced">PAYMENT DEADLINE</span>
                  <p>{formatDateTime(order.expiresAt)}</p>
                </>
              )}
            </section>
          </div>

          <section className="orders-progress-block">
            <div className="orders-progress-heading">
              <span className="orders-detail-label">ORDER PROGRESS</span>
              <span>{order.statusHistory.length} {order.statusHistory.length === 1 ? "update" : "updates"}</span>
            </div>
            <div className="orders-timeline">
              {order.statusHistory.map((event, eventIndex) => (
                <div className="orders-timeline-event" key={event.status + event.at + eventIndex}>
                  <span className="orders-timeline-dot" aria-hidden="true" />
                  <div>
                    <strong>{statusLabels[event.status]}</strong>
                    {event.note && <p>{event.note}</p>}
                    <time dateTime={event.at}>{formatDateTime(event.at)}</time>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {(order.payment.status === "paid" || order.status === "approved" || order.status === "completed") && (
            <section className="orders-progress-block orders-delivery-block">
              <div className="orders-progress-heading">
                <span className="orders-detail-label">DELIVERY JOURNEY</span>
                {shipment && <span>{formatLabel(shipment.status)}</span>}
              </div>
              <ShipmentPanel shipment={shipment} loading={shipmentLoading} error={shipmentError} />
            </section>
          )}
        </div>
      )}
    </article>
  );
}

export default function CustomerOrdersPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [activeFilter, setActiveFilter] = useState<OrderStatus | "all">("all");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 });
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [loadMoreError, setLoadMoreError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [shipment, setShipment] = useState<CustomerShipment | null>(null);
  const [shipmentLoading, setShipmentLoading] = useState(false);
  const [shipmentError, setShipmentError] = useState("");
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({});
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setLogoutError("");
    try {
      await logoutCurrentUser();
      window.location.assign("/");
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "We could not sign you out. Please try again.");
      setIsSigningOut(false);
    }
  }

  useEffect(() => {
    const updateCurrentTime = () => setCurrentTime(Date.now());
    const initialTimeoutId = window.setTimeout(updateCurrentTime, 0);
    const intervalId = window.setInterval(updateCurrentTime, 1000);

    return () => {
      window.clearTimeout(initialTimeoutId);
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        if (currentUser.role !== "customer") {
          setAuthError("My Orders is available with a customer account. Sign out to switch accounts.");
          return;
        }
      })
      .catch(() => {
        if (active) {
          setAuthError("Sign in with your customer account to see your order history.");
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user || user.role !== "customer") return;

    const controller = new AbortController();
    setIsLoadingOrders(true);
    setIsLoadingMore(false);
    setOrdersError("");
    setLoadMoreError("");
    setExpandedOrderId(null);
    setShipment(null);

    listCustomerOrders(
      {
        page: 1,
        limit: PAGE_SIZE,
        status: activeFilter === "all" ? undefined : activeFilter,
      },
      controller.signal,
    )
      .then((result) => {
        if (controller.signal.aborted) return;
        setOrders(result.orders);
        setPagination(result.pagination);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setOrdersError(error instanceof Error ? error.message : "Your orders could not be loaded.");
        setOrders([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingOrders(false);
      });

    return () => controller.abort();
  }, [user, activeFilter, retryCount]);

  useEffect(() => {
    if (!expandedOrderId) {
      setShipment(null);
      setShipmentError("");
      setShipmentLoading(false);
      return;
    }

    const controller = new AbortController();
    setShipment(null);
    setShipmentError("");
    setShipmentLoading(true);

    getCustomerShipment(expandedOrderId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setShipment(result);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) return;
        if (error instanceof OrdersApiError && error.status === 404) {
          setShipment(null);
          return;
        }
        setShipmentError(error instanceof Error ? error.message : "Tracking details could not be loaded.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setShipmentLoading(false);
      });

    return () => controller.abort();
  }, [expandedOrderId]);

  const orderCountLabel = useMemo(() => {
    if (isLoadingOrders) return "Gathering your order history";
    return pagination.total + " " + (pagination.total === 1 ? "order" : "orders") + " in this view";
  }, [isLoadingOrders, pagination.total]);

  async function loadMore() {
    if (isLoadingOrders || isLoadingMore || pagination.page >= pagination.totalPages) return;

    const nextPage = pagination.page + 1;
    setLoadMoreError("");
    setIsLoadingMore(true);

    try {
      const result = await listCustomerOrders({
        page: nextPage,
        limit: PAGE_SIZE,
        status: activeFilter === "all" ? undefined : activeFilter,
      });
      setOrders((current) => {
        const knownIds = new Set(current.map((order) => order.id));
        return [...current, ...result.orders.filter((order) => !knownIds.has(order.id))];
      });
      setPagination(result.pagination);
    } catch (error) {
      setLoadMoreError(error instanceof Error ? error.message : "More orders could not be loaded.");
    } finally {
      setIsLoadingMore(false);
    }
  }

  async function handlePay(order: CustomerOrder) {
    if (payingOrderId) return;
    setPayingOrderId(order.id);
    setActionErrors((current) => ({ ...current, [order.id]: "" }));

    try {
      const payment = await createCustomerPaymentSession(order.id);
      const destination = new URL(payment.gatewayPageUrl);
      if (destination.protocol !== "https:") {
        throw new Error("The payment provider returned an invalid secure checkout link.");
      }
      window.location.assign(destination.toString());
    } catch (error) {
      setActionErrors((current) => ({
        ...current,
        [order.id]: error instanceof Error ? error.message : "Payment could not be started. Please try again.",
      }));
      setPayingOrderId(null);
    }
  }

  async function handleCancel(order: CustomerOrder) {
    if (cancellingOrderId) return;
    const confirmed = window.confirm("Cancel this pending order? This action cannot be undone.");
    if (!confirmed) return;

    setCancellingOrderId(order.id);
    setActionErrors((current) => ({ ...current, [order.id]: "" }));

    try {
      const updated = await cancelCustomerOrder(order.id);
      setOrders((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (error) {
      setActionErrors((current) => ({
        ...current,
        [order.id]: error instanceof Error ? error.message : "This order could not be cancelled. Please try again.",
      }));
    } finally {
      setCancellingOrderId(null);
    }
  }

  function toggleOrder(orderId: string) {
    setExpandedOrderId((current) => current === orderId ? null : orderId);
  }

  return (
    <main className="orders-page">
      <div className="orders-announcement">
        <span>KAARU / A HOME FOR HANDMADE</span>
        <p>Good things, made by people.</p>
        <span className="orders-announcement-side">YOUR ORDER JOURNAL</span>
      </div>

      <header className="orders-header">
        <BrandMark />
        <nav className="orders-nav" aria-label="Order page navigation">
          <Link href="/#collection">Shop pieces</Link>
          <span aria-current="page">My orders</span>
        </nav>
        <div className="orders-header-account">
          {user ? (
            <>
              <span>{user.name}</span>
              <button className="orders-header-shop" style={{ border: 0, background: "transparent", cursor: isSigningOut ? "wait" : "pointer", font: "inherit" }} type="button" onClick={() => void handleSignOut()} disabled={isSigningOut}>
                {isSigningOut ? "Signing out…" : "Sign out"}
              </button>
            </>
          ) : <Link href="/login?next=%2Forders">Sign in</Link>}
          <Link className="orders-header-shop" href="/#collection">Continue shopping <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      {logoutError ? <p role="alert" style={{margin:0,padding:"9px 5vw",background:"#f6ece7",color:"#8a4239",fontSize:10,textAlign:"right"}}>{logoutError}</p> : null}
      <section className="orders-hero">
        <div className="orders-hero-copy">
          <p className="orders-kicker"><span /> A RECORD OF YOUR KAARU FINDS</p>
          <h1>Your order<br /><em>journal.</em></h1>
          <p className="orders-hero-description">
            Every piece has a story. Keep an eye on the ones making their way to you, from the first confirmation to the final delivery.
          </p>
        </div>
        <div className="orders-hero-note">
          <span className="orders-note-mark" aria-hidden="true">✳</span>
          <p>MADE WITH CARE.<br /><em>ON ITS WAY TO YOU.</em></p>
          <span>KAARU / CUSTOMER CARE</span>
        </div>
      </section>

      <section className="orders-content" aria-labelledby="orders-content-title">
        <div className="orders-section-heading">
          <div>
            <p className="orders-kicker"><span /> YOUR PURCHASES</p>
            <h2 id="orders-content-title">The things you’ve <em>chosen.</em></h2>
          </div>
          <p className="orders-count" aria-live="polite">{orderCountLabel}</p>
        </div>

        {authLoading ? (
          <div className="orders-auth-state">
            <span className="orders-mini-loader" />
            Checking your account…
          </div>
        ) : authError ? (
          <div className="orders-access-card">
            <span className="orders-empty-mark" aria-hidden="true">✳</span>
            <h3>Your order journal is just for you.</h3>
            <p>{authError}</p>
            <div>
              <Link className="orders-primary-link" href="/login?next=%2Forders">Sign in to continue <span aria-hidden="true">↗</span></Link>
              <Link className="orders-secondary-link" href="/register?next=%2Forders">Create an account</Link>
            </div>
          </div>
        ) : (
          <>
            <div className="orders-filters" role="group" aria-label="Filter orders by status">
              {filterOptions.map((option) => (
                <button
                  className={activeFilter === option.value ? "orders-filter is-active" : "orders-filter"}
                  type="button"
                  key={option.value}
                  onClick={() => setActiveFilter(option.value)}
                  aria-pressed={activeFilter === option.value}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {isLoadingOrders ? (
              <LoadingOrderCards />
            ) : ordersError ? (
              <div className="orders-load-error" role="alert">
                <span aria-hidden="true">↻</span>
                <h3>Your orders haven’t arrived on this page.</h3>
                <p>{ordersError}</p>
                <button type="button" onClick={() => setRetryCount((current) => current + 1)}>Try again <span aria-hidden="true">↗</span></button>
              </div>
            ) : orders.length === 0 ? (
              <EmptyOrders filtered={activeFilter !== "all"} />
            ) : (
              <div className="orders-list">
                {orders.map((order, index) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    now={currentTime}
                    index={index}
                    expanded={expandedOrderId === order.id}
                    onToggle={() => toggleOrder(order.id)}
                    onPay={() => void handlePay(order)}
                    onCancel={() => void handleCancel(order)}
                    isPaying={payingOrderId === order.id}
                    isCancelling={cancellingOrderId === order.id}
                    actionError={actionErrors[order.id] ?? ""}
                    shipment={expandedOrderId === order.id ? shipment : null}
                    shipmentLoading={expandedOrderId === order.id && shipmentLoading}
                    shipmentError={expandedOrderId === order.id ? shipmentError : ""}
                  />
                ))}
              </div>
            )}

            {!isLoadingOrders && !ordersError && pagination.page < pagination.totalPages && (
              <div className="orders-load-more">
                {loadMoreError && <p role="alert">{loadMoreError}</p>}
                <button type="button" onClick={() => void loadMore()} disabled={isLoadingMore}>
                  {isLoadingMore ? "Gathering more orders…" : "Show more orders"}
                  <span aria-hidden="true">{isLoadingMore ? "…" : "↓"}</span>
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section className="orders-bottom-note">
        <span aria-hidden="true">✳</span>
        <p>Need a hand with an order?</p>
        <small>Keep your order reference ready when contacting the store team.</small>
        <small>KAARU / GOOD THINGS, MADE BY HAND</small>
      </section>

      <footer className="orders-footer">
        <BrandMark />
        <span>© 2026 KAARU</span>
        <Link href="/#top">BACK TO THE STORE ↑</Link>
      </footer>
    </main>
  );
}
