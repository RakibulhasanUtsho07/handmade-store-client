"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { AuthApiError, getCurrentUser } from "@/lib/auth-api";
import {
  clearCustomerCart,
  getCustomerCart,
  removeCustomerCartItem,
  ShoppingApiError,
  updateCustomerCartItem,
  type CustomerCart,
  type CartItem,
} from "@/lib/customer-shopping-api";
import { ShoppingChrome } from "./customer-shopping-chrome";
import styles from "./customer-shopping.module.css";

const money = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2,
});

function formatPrice(value: number): string {
  return "৳ " + money.format(value);
}

function formatCategory(value: string): string {
  return value.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isAvailable(item: CartItem): boolean {
  return item.availability === "available" && Boolean(item.product);
}

function CartSkeleton() {
  return (
    <div className={styles.loadingState} aria-live="polite">
      <span><span className={styles.loadingDot} /> Gathering the pieces in your bag…</span>
    </div>
  );
}

export default function CustomerCartPage() {
  const [cart, setCart] = useState<CustomerCart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getCurrentUser()
      .then((user) => {
        if (controller.signal.aborted) return;
        if (user.role !== "customer") {
          setAuthError("Your bag is connected to a customer account. Sign in with one to continue.");
          setAuthLoading(false);
          setIsLoading(false);
          return;
        }

        setAuthLoading(false);
        return getCustomerCart(controller.signal);
      })
      .then((result) => {
        if (!result || controller.signal.aborted) return;
        setCart(result);
        setLoadError("");
        setRequiresSignIn(false);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) return;
        if (
          (error instanceof AuthApiError || error instanceof ShoppingApiError) &&
          (error.status === 401 || error.status === 403)
        ) {
          setRequiresSignIn(true);
        }
        setLoadError(error instanceof Error ? error.message : "Your bag could not be loaded.");
        setAuthLoading(false);
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [retryCount]);

  async function changeQuantity(item: CartItem, nextQuantity: number) {
    if (!item.product || busyProductId || isClearing) return;
    setBusyProductId(item.productId);
    setActionError("");
    try {
      const updated = await updateCustomerCartItem(item.productId, nextQuantity);
      setCart(updated);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The quantity could not be changed.");
    } finally {
      setBusyProductId(null);
    }
  }

  async function removeItem(item: CartItem) {
    if (busyProductId || isClearing) return;
    setBusyProductId(item.productId);
    setActionError("");
    try {
      const updated = await removeCustomerCartItem(item.productId);
      setCart(updated);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "This piece could not be removed.");
    } finally {
      setBusyProductId(null);
    }
  }

  async function clearCart() {
    if (!cart || cart.items.length === 0 || isClearing || busyProductId) return;
    if (!window.confirm("Remove every piece from your bag?")) return;
    setIsClearing(true);
    setActionError("");
    try {
      setCart(await clearCustomerCart());
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Your bag could not be cleared.");
    } finally {
      setIsClearing(false);
    }
  }

  const hasUnavailableItems = Boolean(cart?.items.some((item) => !isAvailable(item)));
  const canCheckout = Boolean(cart && cart.items.length > 0 && !hasUnavailableItems);

  return (
    <ShoppingChrome note="A FEW GOOD THINGS, GATHERED IN ONE PLACE.">
      <section className={styles.content}>
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link><span>/</span><span>Your bag</span>
        </div>

        <div className={styles.introRow}>
          <div>
            <p className={styles.kicker}>YOUR KAARU BAG</p>
            <h1 className={styles.title}>A place for the things<br /><em>you love.</em></h1>
          </div>
          <p className={styles.subtitle}>
            A few thoughtful pieces, chosen at your own pace. Take another look before they make their way home.
          </p>
        </div>

        {authLoading || isLoading ? (
          <CartSkeleton />
        ) : authError || requiresSignIn ? (
          <div className={styles.accessState}>
            <span className={styles.emptyMark} aria-hidden="true">✳</span>
            <h2>Your bag is just for you.</h2>
            <p>{authError || "Sign in with your customer account to see the pieces you have gathered."}</p>
            <Link className={styles.primaryButton} href="/login?next=%2Fcart">Sign in to your account <span>↗</span></Link>
          </div>
        ) : loadError ? (
          <div className={styles.accessState} role="alert">
            <span className={styles.emptyMark} aria-hidden="true">↻</span>
            <h2>We couldn’t open your bag.</h2>
            <p>{loadError}</p>
            <button className={styles.primaryButton} type="button" onClick={() => { setIsLoading(true); setLoadError(""); setRetryCount((value) => value + 1); }}>
              Try again <span>↗</span>
            </button>
          </div>
        ) : cart && cart.items.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyMark} aria-hidden="true">✳</span>
            <h2>Nothing here just yet.</h2>
            <p>When a handmade piece catches your eye, add it to your bag and it will be waiting here for you.</p>
            <Link className={styles.secondaryButton} href="/products">Find something lovely <span>↗</span></Link>
          </div>
        ) : cart ? (
          <>
            {actionError && <p className={styles.inlineError} role="alert">{actionError}</p>}
            {hasUnavailableItems && (
              <p className={styles.stockNotice} role="status">
                A piece in your bag needs a small adjustment before checkout. Check its availability below, then update the quantity or remove it.
              </p>
            )}

            <div className={styles.cartLayout}>
              <div>
                <div className={styles.cartLines}>
                  {cart.items.map((item) => {
                    const product = item.product;
                    const unavailable = !product || item.availability === "unavailable";
                    const insufficient = item.availability === "insufficient_stock";
                    const hasBusyAction = busyProductId !== null || isClearing;
                    const isActiveItem = busyProductId === item.productId;
                    const lineTotal = product ? product.price * item.quantity : 0;
                    const safeImage = product?.imageUrl || "";
                    const itemDescription = !product || item.availability === "unavailable"
                      ? "This item can no longer be ordered. Remove it to continue."
                      : item.availability === "insufficient_stock"
                        ? "Only " + product.stock + (product.stock === 1 ? " piece is" : " pieces are") + " currently available."
                        : "Made by an independent maker. Ready for its next home.";

                    return (
                      <article className={styles.cartItem} key={item.productId}>
                        <div className={styles.itemMedia}>
                          {safeImage ? (
                            <Image src={safeImage} alt={product?.name || "Handmade piece"} fill unoptimized sizes="(max-width: 480px) 89px, 142px" />
                          ) : (
                            <div className={styles.emptyMark} aria-hidden="true">✳</div>
                          )}
                        </div>

                        <div className={styles.itemCopy}>
                          <span className={styles.itemMeta}>{product ? formatCategory(product.category) : "NO LONGER AVAILABLE"}</span>
                          <h2 className={styles.itemTitle}>{product?.name || "This piece is no longer available"}</h2>
                          <p className={styles.itemDescription}>{itemDescription}</p>
                          <span className={styles.availability + ((unavailable || insufficient) ? " " + styles.availabilityWarning : "")}>
                            {unavailable ? "Unavailable" : insufficient ? "Quantity needs attention" : "Available to order"}
                          </span>

                          <div className={styles.itemControls}>
                            {!unavailable && product && product.stock > 0 && (
                              <div className={styles.quantityControl} aria-label={"Quantity for " + product.name}>
                                <button
                                  className={styles.quantityButton}
                                  type="button"
                                  aria-label="Decrease quantity"
                                  disabled={hasBusyAction || item.quantity <= 1}
                                  onClick={() => void changeQuantity(item, item.quantity - 1)}
                                >−</button>
                                <span className={styles.quantityValue} aria-live="polite">{item.quantity}</span>
                                <button
                                  className={styles.quantityButton}
                                  type="button"
                                  aria-label="Increase quantity"
                                  disabled={hasBusyAction || item.quantity >= Math.min(product.stock, 1000)}
                                  onClick={() => void changeQuantity(item, item.quantity + 1)}
                                >+</button>
                              </div>
                            )}
                            {insufficient && product && product.stock > 0 && (
                              <button className={styles.removeButton} type="button" disabled={hasBusyAction} onClick={() => void changeQuantity(item, product.stock)}>
                                Use available quantity
                              </button>
                            )}
                            <button className={styles.removeButton} type="button" disabled={hasBusyAction} onClick={() => void removeItem(item)}>
                              {isActiveItem ? "Updating…" : "Remove"}
                            </button>
                          </div>
                        </div>

                        <strong className={styles.linePrice}>{formatPrice(lineTotal)}</strong>
                      </article>
                    );
                  })}
                </div>

                <div className={styles.makerNote}>
                  <span aria-hidden="true">✳</span>
                  One maker at a time — each order comes from a single independent shop.
                </div>
                <button className={styles.removeButton} type="button" disabled={isClearing || Boolean(busyProductId)} onClick={() => void clearCart()}>
                  {isClearing ? "Clearing your bag…" : "Clear your bag"}
                </button>
              </div>

              <aside className={styles.summary}>
                <p className={styles.summaryEyebrow}>A QUICK RECAP</p>
                <h2 className={styles.summaryTitle}>Your order, so far.</h2>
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
                <Link
                  className={styles.primaryButton + (!canCheckout ? " " + styles.disabledLink : "")}
                  href="/checkout"
                  aria-disabled={!canCheckout}
                  onClick={(event) => { if (!canCheckout) event.preventDefault(); }}
                >
                  Continue to checkout <span>↗</span>
                </Link>
                {!canCheckout && (
                  <p className={styles.summaryFootnote}>Resolve unavailable pieces above before continuing.</p>
                )}
                <p className={styles.summaryFootnote}>Your address and contact details come next. Payment is completed securely through the store’s payment provider.</p>
                <Link className={styles.secondaryButton} href="/products">Continue looking around</Link>
              </aside>
            </div>
          </>
        ) : null}
      </section>
    </ShoppingChrome>
  );
}
