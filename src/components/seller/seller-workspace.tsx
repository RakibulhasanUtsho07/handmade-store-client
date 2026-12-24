"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { getCurrentUser, logoutCurrentUser } from "@/lib/auth-api";
import type { AuthUser } from "@/lib/auth-api";
import { sellerRequest } from "@/components/seller/seller-api";

type SellerSection =
  | "overview"
  | "products"
  | "product-new"
  | "product-edit"
  | "orders"
  | "shipments"
  | "store"
  | "earnings"
  | "payouts"
  | "inventory";

interface SellerWorkspaceProps {
  section: SellerSection;
  productId?: string;
}

interface Product {
  id: string;
  sellerId: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  ratingAverage?: number;
  ratingCount?: number;
}

interface Order {
  id: string;
  customerId: string;
  sellerId: string;
  items: Array<{ productId: string; name: string; price: number; quantity: number }>;
  total: number;
  address: string;
  phone: string;
  status: "pending" | "paid" | "approved" | "completed" | "cancelled";
  statusHistory: Array<{ status: string; actorId?: string; note?: string; at: string }>;
  expiresAt: string;
  payment: { transactionId: string; status: string; amount: number; currency: "BDT" };
}

type ShipmentStatus = "processing" | "shipped" | "in_transit" | "out_for_delivery" | "delivered" | "delivery_failed";

interface Shipment {
  id: string;
  orderId: string;
  customerId: string;
  sellerId: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string;
  estimatedDeliveryAt?: string;
  status: ShipmentStatus;
  history: Array<{ status: ShipmentStatus; note: string; location?: string; actorId: string; at: string }>;
}

interface Earnings {
  currency: "BDT";
  availableBalance: number;
  reservedBalance: number;
  lifetimeEarnings: number;
  refundedTotal: number;
  paidOutTotal: number;
}

interface LedgerEntry {
  id: string;
  orderId: string | null;
  payoutId: string | null;
  actorId: string | null;
  type: string;
  amount: number;
  currency: "BDT";
  note: string;
  createdAt: string;
}

interface Payout {
  id: string;
  amount: number;
  currency: "BDT";
  method: string;
  accountName: string;
  accountNumberMasked: string;
  bankName: string | null;
  note: string | null;
  status: string;
  history: Array<{ action: string; note: string; at: string }>;
  reviewNote: string | null;
  payoutReference: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Movement {
  id: string;
  productId: string;
  productName: string;
  action: string;
  quantityChange: number;
  stockBefore: number;
  stockAfter: number;
  reason: string;
  createdAt: string;
}

interface DashboardStats {
  orders: { total: number; byStatus: Record<string, number> };
  financials: {
    currency: "BDT";
    grossRevenue: number;
    paidOrderCount: number;
    averageOrderValue: number;
    trend: Array<{ date: string; paidOrders: number; revenue: number }>;
    topProducts?: Array<{ productId: string; name: string; unitsSold: number; revenue: number }>;
  };
  products?: { total: number; inStock: number; outOfStock: number };
  period: string;
}

const NAV_GROUPS = [
  {
    label: "WORKSPACE",
    items: [
      { section: "overview", label: "Overview", href: "/seller", icon: "◫" },
      { section: "orders", label: "Orders", href: "/seller/orders", icon: "▤" },
      { section: "shipments", label: "Shipments", href: "/seller/shipments", icon: "↗" },
    ],
  },
  {
    label: "CATALOGUE",
    items: [
      { section: "products", label: "Products", href: "/seller/products", icon: "◇" },
      { section: "product-new", label: "Add a piece", href: "/seller/products/new", icon: "＋" },
      { section: "inventory", label: "Inventory", href: "/seller/inventory", icon: "▦" },
      { section: "store", label: "Store settings", href: "/seller/store", icon: "⌂" },
    ],
  },
  {
    label: "FINANCES",
    items: [
      { section: "earnings", label: "Earnings & ledger", href: "/seller/earnings", icon: "৳" },
      { section: "payouts", label: "Payouts", href: "/seller/payouts", icon: "⇧" },
    ],
  },
] as const;

const PAGE_META: Record<SellerSection, { eyebrow: string; title: string; description: string }> = {
  overview: { eyebrow: "YOUR STUDIO", title: "A good day to make things.", description: "A clear view of the work, the orders and the value you have created." },
  products: { eyebrow: "THE COLLECTION", title: "Your pieces.", description: "Keep your catalogue considered, current and ready to be found." },
  "product-new": { eyebrow: "ADD TO THE COLLECTION", title: "Introduce a new piece.", description: "Tell its story clearly. The details you add here become its public product listing." },
  "product-edit": { eyebrow: "THE COLLECTION", title: "Refine a piece.", description: "Update the details customers see. Stock is managed separately in inventory." },
  orders: { eyebrow: "FULFILMENT", title: "Orders to look after.", description: "Review paid orders, make a decision and keep each customer informed." },
  shipments: { eyebrow: "ON THE WAY", title: "A thoughtful delivery.", description: "Create shipment details and keep delivery milestones up to date." },
  store: { eyebrow: "YOUR CORNER OF KAARU", title: "Your store, your voice.", description: "Shape the storefront customers visit when they discover your work." },
  earnings: { eyebrow: "THE NUMBERS", title: "What your work has earned.", description: "A transparent view of your available balance and every ledger movement." },
  payouts: { eyebrow: "YOUR MONEY", title: "Move your earnings.", description: "Request a payout and follow its review status from one place." },
  inventory: { eyebrow: "THE WORKROOM", title: "Know what is on the shelf.", description: "Adjust stock with a reason, then keep an auditable record of every movement." },
};

const formatMoney = (value: number): string =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 2 }).format(Number.isFinite(value) ? value : 0);

const formatDate = (value?: string): string => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short", year: "numeric" }).format(date);
};

const readable = (value?: string): string =>
  (value || "—").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const statusTone = (status: string): string => {
  if (["paid", "approved", "completed", "delivered", "paid_out"].includes(status)) return "positive";
  if (["pending", "requested", "processing", "in_transit", "out_for_delivery"].includes(status)) return "attention";
  if (["cancelled", "rejected", "delivery_failed", "failed", "refunded"].includes(status)) return "negative";
  return "neutral";
};

function BrandMark() {
  return (
    <Link href="/" className="seller-brand" aria-label="Kaaru home">
      <span className="seller-brand-symbol"><i /></span>
      <span className="seller-brand-word">kaaru</span>
      <span className="seller-brand-caption">SELLER STUDIO</span>
    </Link>
  );
}

function StatusPill({ status }: { status: string }) {
  return <span className={"seller-status seller-status--" + statusTone(status)}>{readable(status)}</span>;
}

function StatCard({ label, value, note, icon }: { label: string; value: string; note: string; icon: string }) {
  return (
    <article className="seller-stat">
      <div className="seller-stat-head"><span>{label}</span><span className="seller-stat-icon">{icon}</span></div>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

function SectionHeading({ title, note, action }: { title: string; note?: string; action?: ReactNode }) {
  return <div className="seller-section-heading"><div><h2>{title}</h2>{note ? <p>{note}</p> : null}</div>{action}</div>;
}

function EmptyState({ title, note, action }: { title: string; note: string; action?: ReactNode }) {
  return <div className="seller-empty"><span className="seller-empty-mark">✳</span><h3>{title}</h3><p>{note}</p>{action}</div>;
}

function Field({ label, name, value, onChange, type = "text", placeholder, required = false, min, max, step, disabled = false, hint }: {
  label: string; name: string; value: string; onChange: (name: string, value: string) => void;
  type?: string; placeholder?: string; required?: boolean; min?: string; max?: string; step?: string; disabled?: boolean; hint?: string;
}) {
  return (
    <label className="seller-field">
      <span>{label}</span>
      <input name={name} type={type} value={value} onChange={(event) => onChange(name, event.target.value)}
        placeholder={placeholder} required={required} min={min} max={max} step={step} disabled={disabled} />
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function TextAreaField({ label, name, value, onChange, required = false, placeholder, rows = 4 }: {
  label: string; name: string; value: string; onChange: (name: string, value: string) => void;
  required?: boolean; placeholder?: string; rows?: number;
}) {
  return (
    <label className="seller-field">
      <span>{label}</span>
      <textarea name={name} value={value} rows={rows} onChange={(event) => onChange(name, event.target.value)}
        placeholder={placeholder} required={required} />
    </label>
  );
}

function ActionButton({ children, onClick, variant = "primary", disabled = false, type = "button" }: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "quiet" | "danger"; disabled?: boolean; type?: "button" | "submit";
}) {
  return <button className={"seller-button seller-button--" + variant} type={type} onClick={onClick} disabled={disabled}>{children}</button>;
}

export default function SellerWorkspace({ section, productId }: SellerWorkspaceProps) {
  const router = useRouter();
  const meta = PAGE_META[section];
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadedPageKey, setLoadedPageKey] = useState("");
  const [data, setData] = useState<Record<string, any>>({});
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<Record<string, string | boolean>>({});
  const [search, setSearch] = useState("");
  const [payoutRequestKey, setPayoutRequestKey] = useState("");
  const [minimumDeliveryDate, setMinimumDeliveryDate] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const task = window.setTimeout(() => {
      const today = new Date();
      const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");
      setMinimumDeliveryDate(localDate);
    }, 0);

    return () => window.clearTimeout(task);
  }, []);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await logoutCurrentUser();
      window.location.assign("/");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "We could not sign you out. Please try again.");
      setIsSigningOut(false);
    }
  }

  const changeField = (name: string, value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const fieldValue = (name: string): string => String(form[name] ?? "");
  const pageKey = user ? [user.id, section, productId ?? ""].join(":") : "";
  const isPageLoading =
    section !== "product-new" &&
    (loading || (user !== null && loadedPageKey !== pageKey));

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        if (currentUser.role !== "seller") {
          setAuthError("This studio is available to seller accounts. Sign in with your seller account to continue.");
          return;
        }
        setUser(currentUser);
      })
      .catch((error: unknown) => {
        if (active) setAuthError(error instanceof Error ? error.message : "Please sign in to open your seller studio.");
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => { active = false; };
  }, []);

  const loadPage = useCallback(async (sellerId: string) => {
    if (section === "product-new") return;

    try {
      const productQuery = "?page=1&limit=100";
      if (section === "overview") {
        const [stats, orders, earnings] = await Promise.all([
          sellerRequest<{ stats: DashboardStats }>("/api/dashboard/stats?period=30d"),
          sellerRequest<{ orders: Order[]; pagination: any }>("/api/orders?page=1&limit=8"),
          sellerRequest<{ earnings: Earnings }>("/api/sellers/me/earnings"),
        ]);
        setData({ stats: stats.stats, orders: orders.orders, earnings: earnings.earnings });
      } else if (section === "products" || section === "inventory") {
        const [products, movements] = await Promise.all([
          sellerRequest<{ products: Product[]; pagination: any }>("/api/products/mine" + productQuery),
          section === "inventory"
            ? sellerRequest<{ movements: Movement[]; pagination: any }>("/api/inventory/movements?page=1&limit=30")
            : Promise.resolve({ movements: [], pagination: null }),
        ]);
        setData({ products: products.products, pagination: products.pagination, movements: movements.movements });
      } else if (section === "product-edit" && productId) {
        const result = await sellerRequest<{ product: Product }>("/api/products/" + encodeURIComponent(productId));
        if (result.product.sellerId !== sellerId) throw new Error("This product does not belong to your seller account.");
        setData({ product: result.product });
        setForm({
          name: result.product.name,
          description: result.product.description,
          category: result.product.category,
          price: String(result.product.price),
          imageUrl: result.product.imageUrl,
        });
      } else if (section === "orders") {
        const result = await sellerRequest<{ orders: Order[]; pagination: any }>("/api/orders?page=1&limit=100");
        setData({ orders: result.orders, pagination: result.pagination });
      } else if (section === "shipments") {
        const [shipments, orders] = await Promise.all([
          sellerRequest<{ shipments: Shipment[]; pagination: any }>("/api/shipments?page=1&limit=100"),
          sellerRequest<{ orders: Order[]; pagination: any }>("/api/orders?page=1&limit=100"),
        ]);
        setData({ shipments: shipments.shipments, orders: orders.orders });
      } else if (section === "store") {
        const result = await sellerRequest<{ seller: { id: string; displayName: string }; storefront: any }>("/api/sellers/me/storefront");
        setData({ storefront: result.storefront, seller: result.seller });
        if (result.storefront) {
          setForm({
            storeName: result.storefront.storeName || "",
            slug: result.storefront.slug || "",
            description: result.storefront.description || "",
            logoUrl: result.storefront.logoUrl || "",
            bannerUrl: result.storefront.bannerUrl || "",
            location: result.storefront.location || "",
            contactPhone: result.storefront.contactPhone || "",
            shippingPolicy: result.storefront.shippingPolicy || "",
            returnPolicy: result.storefront.returnPolicy || "",
            website: result.storefront.links?.website || "",
            facebook: result.storefront.links?.facebook || "",
            instagram: result.storefront.links?.instagram || "",
            isPublished: Boolean(result.storefront.isPublished),
          });
        } else {
          setForm({ storeName: result.seller.displayName + "'s Studio", slug: "", description: "", isPublished: false });
        }
      } else if (section === "earnings") {
        const [summary, ledger] = await Promise.all([
          sellerRequest<{ earnings: Earnings }>("/api/sellers/me/earnings"),
          sellerRequest<{ entries: LedgerEntry[]; pagination: any }>("/api/sellers/me/ledger?page=1&limit=50"),
        ]);
        setData({ earnings: summary.earnings, entries: ledger.entries, pagination: ledger.pagination });
      } else if (section === "payouts") {
        const [summary, payouts] = await Promise.all([
          sellerRequest<{ earnings: Earnings }>("/api/sellers/me/earnings"),
          sellerRequest<{ payouts: Payout[]; pagination: any }>("/api/sellers/me/payouts?page=1&limit=50"),
        ]);
        setData({ earnings: summary.earnings, payouts: payouts.payouts, pagination: payouts.pagination });
      }
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "We could not load this part of your studio.");
    } finally {
      setLoadedPageKey([sellerId, section, productId ?? ""].join(":"));
      setLoading(false);
    }
  }, [section, productId]);

  useEffect(() => {
    if (!user || section === "product-new") return;

    // Start data loading after the effect has completed. This keeps
    // synchronous state updates out of the effect phase.
    const task = window.setTimeout(() => {
      void loadPage(user.id);
    }, 0);

    return () => window.clearTimeout(task);
  }, [user, section, loadPage]);

  const refresh = async () => {
    if (!user) return;
    setLoading(true);
    setPageError("");
    setNotice("");
    await loadPage(user.id);
  };

  async function runOrderAction(orderId: string, status: "approved" | "cancelled" | "completed") {
    setBusy(true);
    setPageError("");
    setNotice("");
    try {
      const result = await sellerRequest<{ order: Order }>("/api/orders/" + encodeURIComponent(orderId) + "/status", {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setNotice(status === "approved" ? "Order approved. You can now prepare its shipment." : status === "cancelled" ? "The order was declined and marked for refund review." : "Order marked as completed.");
      setData((current) => ({
        ...current,
        orders: (current.orders || []).map((order: Order) => order.id === orderId ? result.order : order),
      }));
      if (section === "overview") await refresh();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "The order could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  async function runShipmentAdvance(shipment: Shipment) {
    const nextStatus: Partial<Record<ShipmentStatus, ShipmentStatus>> = {
      processing: "shipped",
      shipped: "in_transit",
      in_transit: "out_for_delivery",
      out_for_delivery: "delivered",
      delivery_failed: "out_for_delivery",
    };
    const next = nextStatus[shipment.status];
    if (!next) return;
    setBusy(true);
    setPageError("");
    setNotice("");
    try {
      const result = await sellerRequest<{ shipment: Shipment }>("/api/shipments/orders/" + encodeURIComponent(shipment.orderId) + "/status", {
        method: "PATCH",
        body: JSON.stringify({ status: next, note: "Updated by the seller from the Kaaru studio." }),
      });
      setData((current) => ({
        ...current,
        shipments: (current.shipments || []).map((item: Shipment) => item.id === shipment.id ? result.shipment : item),
      }));
      setNotice("Shipment updated to " + readable(next) + ".");
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "The shipment could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  async function submitPageForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setPageError("");
    setNotice("");
    try {
      if (section === "product-new") {
        await sellerRequest<{ product: Product }>("/api/products", {
          method: "POST",
          body: JSON.stringify({
            name: fieldValue("name").trim(),
            description: fieldValue("description").trim(),
            category: fieldValue("category").trim().toLowerCase(),
            price: Number(fieldValue("price")),
            stock: Number(fieldValue("stock")),
            imageUrl: fieldValue("imageUrl").trim(),
          }),
        });
        router.push("/seller/products");
        return;
      }

      if (section === "product-edit" && productId) {
        await sellerRequest<{ product: Product }>("/api/products/" + encodeURIComponent(productId), {
          method: "PATCH",
          body: JSON.stringify({
            name: fieldValue("name").trim(),
            description: fieldValue("description").trim(),
            category: fieldValue("category").trim().toLowerCase(),
            price: Number(fieldValue("price")),
            imageUrl: fieldValue("imageUrl").trim(),
          }),
        });
        setNotice("Product details saved.");
        await refresh();
        return;
      }

      if (section === "store") {
        const links: Record<string, string | null> = {
          website: fieldValue("website").trim() || null,
          facebook: fieldValue("facebook").trim() || null,
          instagram: fieldValue("instagram").trim() || null,
        };
        const payload: Record<string, unknown> = {
          storeName: fieldValue("storeName").trim(),
          slug: fieldValue("slug").trim().toLowerCase(),
          description: fieldValue("description").trim(),
          isPublished: Boolean(form.isPublished),
          links,
        };
        ["logoUrl", "bannerUrl", "location", "contactPhone", "shippingPolicy", "returnPolicy"].forEach((key) => {
          payload[key] = fieldValue(key).trim() || null;
        });
        const result = await sellerRequest<{ storefront: any }>("/api/sellers/me/storefront", {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setData((current) => ({ ...current, storefront: result.storefront }));
        setNotice("Your storefront settings have been saved.");
        return;
      }

      if (section === "shipments") {
        const orderId = fieldValue("orderId");
        const payload: Record<string, unknown> = {
          carrier: fieldValue("carrier").trim(),
          trackingNumber: fieldValue("trackingNumber").trim(),
        };
        if (fieldValue("trackingUrl").trim()) payload.trackingUrl = fieldValue("trackingUrl").trim();
        if (fieldValue("estimatedDeliveryAt")) {
          payload.estimatedDeliveryAt = new Date(fieldValue("estimatedDeliveryAt") + "T23:59:00").toISOString();
        }
        const result = await sellerRequest<{ shipment: Shipment }>("/api/shipments/orders/" + encodeURIComponent(orderId), {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setData((current) => ({
          ...current,
          shipments: [result.shipment, ...(current.shipments || [])],
        }));
        setForm((current) => ({ ...current, orderId: "", carrier: "", trackingNumber: "", trackingUrl: "", estimatedDeliveryAt: "" }));
        setNotice("Shipment details created for the approved order.");
        return;
      }

      if (section === "payouts") {
        const method = fieldValue("method") || "bkash";
        const requestKey = payoutRequestKey || window.crypto.randomUUID();
        setPayoutRequestKey(requestKey);
        const payload: Record<string, unknown> = {
          amount: Number(fieldValue("amount")),
          requestKey,
          method,
          accountName: fieldValue("accountName").trim(),
          accountNumber: fieldValue("accountNumber").trim(),
        };
        if (method === "bank_transfer") payload.bankName = fieldValue("bankName").trim();
        if (fieldValue("note").trim()) payload.note = fieldValue("note").trim();
        const result = await sellerRequest<{ payout: Payout }>("/api/sellers/me/payouts", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Payout request submitted. The amount is now reserved while it is reviewed.");
        setPayoutRequestKey("");
        setForm((current) => ({ ...current, amount: "", accountName: "", accountNumber: "", bankName: "", note: "" }));
        setData((current) => ({ ...current, payouts: [result.payout, ...(current.payouts || [])] }));
        await refresh();
        return;
      }

      if (section === "inventory") {
        const productIdValue = fieldValue("productId");
        const result = await sellerRequest<{ movement: Movement }>("/api/products/" + encodeURIComponent(productIdValue) + "/stock-adjustments", {
          method: "POST",
          body: JSON.stringify({
            quantityChange: Number(fieldValue("quantityChange")),
            reason: fieldValue("reason").trim(),
          }),
        });
        setNotice("Stock changed and the movement was written to your inventory ledger.");
        setForm((current) => ({ ...current, quantityChange: "", reason: "" }));
        setData((current) => ({
          ...current,
          movements: [result.movement, ...(current.movements || [])],
          products: (current.products || []).map((product: Product) => product.id === productIdValue
            ? { ...product, stock: result.movement.stockAfter }
            : product),
        }));
        return;
      }
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "The form could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm("Delete “" + product.name + "”? This cannot be undone.")) return;
    setBusy(true);
    setPageError("");
    setNotice("");
    try {
      await sellerRequest<{}>("/api/products/" + encodeURIComponent(product.id), { method: "DELETE" });
      setData((current) => ({ ...current, products: (current.products || []).filter((item: Product) => item.id !== product.id) }));
      setNotice("Product removed from your catalogue.");
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "The product could not be deleted.");
    } finally {
      setBusy(false);
    }
  }

  const visibleProducts = useMemo(() => {
    const products: Product[] = data.products || [];
    const needle = search.trim().toLowerCase();
    return needle ? products.filter((product) => (product.name + " " + product.category).toLowerCase().includes(needle)) : products;
  }, [data.products, search]);

  const headerAction = section === "products"
    ? <Link href="/seller/products/new" className="seller-button seller-button--primary">Add a piece <span>↗</span></Link>
    : section === "orders" ? <Link href="/seller/shipments" className="seller-text-link">Manage shipments ↗</Link>
    : null;

  let pageContent: ReactNode = null;

  if (section === "overview") {
    const stats: DashboardStats | undefined = data.stats;
    const earnings: Earnings | undefined = data.earnings;
    const orders: Order[] = data.orders || [];
    const trend = stats?.financials?.trend || [];
    const maxRevenue = Math.max(1, ...trend.map((point) => point.revenue));
    pageContent = (
      <>
        <section className="seller-welcome">
          <div className="seller-welcome-copy">
            <span className="seller-kicker">THE MAKER&apos;S DESK · 30 DAY VIEW</span>
            <h2>Make room for<br /><em>good work.</em></h2>
            <p>Your studio is in motion. Here is how the last month has been taking shape.</p>
            <Link href="/seller/orders" className="seller-welcome-link">Review your orders <span>↗</span></Link>
          </div>
          <div className="seller-welcome-aside">
            <span className="seller-orbit seller-orbit--one" />
            <span className="seller-orbit seller-orbit--two" />
            <span className="seller-aside-caption">OBJECTS WITH ORIGIN</span>
            <span className="seller-aside-number">{String(stats?.orders?.total ?? 0).padStart(2, "0")}</span>
            <span className="seller-aside-label">ORDERS IN YOUR STUDIO</span>
          </div>
        </section>
        <div className="seller-stat-grid">
          <StatCard label="Gross revenue · 30 days" value={formatMoney(stats?.financials?.grossRevenue ?? 0)} note={(stats?.financials?.paidOrderCount ?? 0) + " paid orders"} icon="৳" />
          <StatCard label="Available to withdraw" value={formatMoney(earnings?.availableBalance ?? 0)} note={formatMoney(earnings?.reservedBalance ?? 0) + " currently reserved"} icon="↗" />
          <StatCard label="Orders received" value={String(stats?.orders?.total ?? 0)} note={(stats?.orders?.byStatus?.pending ?? 0) + " awaiting payment"} icon="▤" />
          <StatCard label="Pieces in catalogue" value={String(stats?.products?.total ?? 0)} note={(stats?.products?.outOfStock ?? 0) + " currently out of stock"} icon="◇" />
        </div>
        <div className="seller-overview-grid">
          <section className="seller-panel seller-chart-panel">
            <SectionHeading title="Sales, over time" note="Verified paid orders · BDT" />
            {trend.length ? (
              <div className="seller-chart">
                <div className="seller-chart-bars">
                  {trend.map((point) => (
                    <div className="seller-chart-column" key={point.date} title={formatMoney(point.revenue)}>
                      <span className="seller-chart-value">{point.revenue > 0 ? formatMoney(point.revenue) : ""}</span>
                      <div className="seller-chart-bar-wrap"><span style={{ height: Math.max(3, (point.revenue / maxRevenue) * 100) + "%" }} /></div>
                      <span className="seller-chart-date">{new Intl.DateTimeFormat("en", { day: "numeric", month: "short" }).format(new Date(point.date))}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : <EmptyState title="Your first sale will begin the story." note="Paid order activity will appear here as customers discover your work." />}
          </section>
          <section className="seller-panel seller-summary-panel">
            <SectionHeading title="A few useful numbers" note="Across your seller account" />
            <div className="seller-summary-line"><span>Lifetime earnings</span><strong>{formatMoney(earnings?.lifetimeEarnings ?? 0)}</strong></div>
            <div className="seller-summary-line"><span>Refunded total</span><strong>{formatMoney(earnings?.refundedTotal ?? 0)}</strong></div>
            <div className="seller-summary-line"><span>Already paid out</span><strong>{formatMoney(earnings?.paidOutTotal ?? 0)}</strong></div>
            <div className="seller-summary-foot"><Link href="/seller/earnings">Open earnings ledger ↗</Link></div>
          </section>
        </div>
        <section className="seller-panel seller-table-panel">
          <SectionHeading title="The latest orders" note="A little attention goes a long way." action={<Link href="/seller/orders" className="seller-text-link">All orders ↗</Link>} />
          <OrdersTable orders={orders} userId={user?.id || ""} onAction={runOrderAction} busy={busy} compact />
        </section>
      </>
    );
  }

  if (section === "products") {
    pageContent = (
      <section className="seller-panel seller-table-panel">
        <SectionHeading title="Your catalogue" note={(data.products || []).length + " pieces in this view. Stock quantities are managed in Inventory."} />
        <div className="seller-table-tools">
          <label className="seller-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a piece or category" /></label>
          <span className="seller-table-count">{visibleProducts.length} showing</span>
        </div>
        {visibleProducts.length ? (
          <div className="seller-table-scroll"><table className="seller-table"><thead><tr><th>PIECE</th><th>CATEGORY</th><th>PRICE</th><th>AVAILABLE</th><th>RATING</th><th /></tr></thead><tbody>
            {visibleProducts.map((product) => (
              <tr key={product.id}>
                <td><div className="seller-product-cell"><Image src={product.imageUrl} alt="" width={42} height={42} unoptimized /><div><strong>{product.name}</strong><small>{product.id.slice(-7).toUpperCase()}</small></div></div></td>
                <td>{readable(product.category)}</td><td>{formatMoney(product.price)}</td>
                <td><span className={product.stock > 0 ? "seller-stock" : "seller-stock seller-stock--empty"}>{product.stock} units</span></td>
                <td>{product.ratingCount ? product.ratingAverage?.toFixed(1) + " · " + product.ratingCount : "—"}</td>
                <td><div className="seller-row-actions"><Link href={"/seller/products/" + product.id + "/edit"}>Edit</Link><button type="button" onClick={() => void deleteProduct(product)} disabled={busy}>Remove</button></div></td>
              </tr>
            ))}
          </tbody></table></div>
        ) : <EmptyState title={search ? "No pieces match that search." : "Your collection is waiting."} note={search ? "Try a different name or category." : "Add your first product to begin building a collection."} action={!search ? <Link href="/seller/products/new" className="seller-button seller-button--primary">Add your first piece</Link> : null} />}
      </section>
    );
  }

  if (section === "product-new" || section === "product-edit") {
    pageContent = (
      <section className="seller-form-layout">
        <form className="seller-panel seller-form-panel" onSubmit={submitPageForm}>
          <SectionHeading title="The details" note="Keep the description clear and true to the piece." />
          <Field label="PRODUCT NAME" name="name" value={fieldValue("name")} onChange={changeField} required placeholder="e.g. Hand-thrown stoneware cup" />
          <TextAreaField label="DESCRIPTION" name="description" value={fieldValue("description")} onChange={changeField} required placeholder="What makes this piece worth keeping?" rows={5} />
          <div className="seller-form-grid">
            <Field label="CATEGORY" name="category" value={fieldValue("category")} onChange={changeField} required placeholder="ceramics" />
            <Field label="PRICE (BDT)" name="price" value={fieldValue("price")} onChange={changeField} type="number" min="0.01" step="0.01" required />
          </div>
          {section === "product-new" ? <Field label="INITIAL STOCK" name="stock" value={fieldValue("stock")} onChange={changeField} type="number" min="0" step="1" required hint="Stock changes are recorded in the inventory ledger." /> : <p className="seller-form-note">To change available stock, use <Link href="/seller/inventory">Inventory</Link>. Product edits do not overwrite stock history.</p>}
          <Field label="IMAGE URL" name="imageUrl" value={fieldValue("imageUrl")} onChange={changeField} type="url" required placeholder="https://…" hint="Use a direct image URL over HTTPS where possible." />
          <div className="seller-form-footer"><Link href="/seller/products" className="seller-text-link">Cancel</Link><ActionButton type="submit" disabled={busy}>{busy ? "Saving…" : section === "product-new" ? "Add to collection" : "Save changes"} <span>↗</span></ActionButton></div>
        </form>
        <aside className="seller-form-aside"><span className="seller-kicker">A NOTE ON PRESENTATION</span><h3>Let the work<br /><em>speak for itself.</em></h3><p>Use a clear name, a useful description and a photograph that shows the piece as it is. The public product page uses these exact details.</p><div className="seller-aside-rule" /><span className="seller-aside-caption">KAARU · MADE BY HAND</span></aside>
      </section>
    );
  }

  if (section === "orders") {
    pageContent = (
      <section className="seller-panel seller-table-panel">
        <SectionHeading title="Every order, in one place" note="Only orders assigned to your seller account are shown." />
        <OrdersTable orders={data.orders || []} userId={user?.id || ""} onAction={runOrderAction} busy={busy} />
        {data.pagination?.total > 100 ? <p className="seller-pagination-note">Showing the newest 100 orders. Older order pages can be added as the catalogue grows.</p> : null}
      </section>
    );
  }

  if (section === "shipments") {
    const shipments: Shipment[] = data.shipments || [];
    const existingOrderIds = new Set(shipments.map((shipment) => shipment.orderId));
    const readyOrders: Order[] = (data.orders || []).filter((order: Order) => order.status === "approved" && order.payment.status === "paid" && !existingOrderIds.has(order.id));
    pageContent = (
      <>
        <section className="seller-panel seller-table-panel">
          <SectionHeading title="In the delivery flow" note={shipments.length + " shipments in your account"} />
          {shipments.length ? <div className="seller-shipment-list">{shipments.map((shipment) => {
            const next: Partial<Record<ShipmentStatus, string>> = { processing: "Mark as shipped", shipped: "In transit", in_transit: "Out for delivery", out_for_delivery: "Confirm delivery", delivery_failed: "Retry delivery" };
            return <article className="seller-shipment-row" key={shipment.id}>
              <div className="seller-shipment-main"><span className="seller-shipment-mark">↗</span><div><strong>Order #{shipment.orderId.slice(-8).toUpperCase()}</strong><p>{shipment.carrier} · {shipment.trackingNumber}</p><small>Updated {formatDate(shipment.history[shipment.history.length - 1]?.at)}</small></div></div>
              <div className="seller-shipment-meta"><StatusPill status={shipment.status} />{shipment.estimatedDeliveryAt ? <small>ETA {formatDate(shipment.estimatedDeliveryAt)}</small> : null}</div>
              <div className="seller-shipment-actions">{shipment.trackingUrl ? <a href={shipment.trackingUrl} target="_blank" rel="noreferrer">Carrier site ↗</a> : null}{next[shipment.status] ? <ActionButton variant="quiet" disabled={busy} onClick={() => void runShipmentAdvance(shipment)}>{next[shipment.status]}</ActionButton> : <span className="seller-muted">Delivery confirmed</span>}</div>
            </article>;
          })}</div> : <EmptyState title="Nothing is on the way yet." note="Once an approved order has shipment details, its progress will appear here." />}
        </section>
        <section className="seller-form-layout seller-shipment-create">
          <form className="seller-panel seller-form-panel" onSubmit={submitPageForm}>
            <SectionHeading title="Prepare a shipment" note="Shipments can be created for paid, approved orders only." />
            <label className="seller-field"><span>APPROVED ORDER</span><select name="orderId" value={fieldValue("orderId")} onChange={(event) => changeField("orderId", event.target.value)} required><option value="">Choose an order</option>{readyOrders.map((order) => <option key={order.id} value={order.id}>#{order.id.slice(-8).toUpperCase()} · {formatMoney(order.total)}</option>)}</select></label>
            <div className="seller-form-grid"><Field label="CARRIER" name="carrier" value={fieldValue("carrier")} onChange={changeField} required placeholder="e.g. Sundarban Courier" /><Field label="TRACKING NUMBER" name="trackingNumber" value={fieldValue("trackingNumber")} onChange={changeField} required /></div>
            <Field label="TRACKING URL (OPTIONAL)" name="trackingUrl" value={fieldValue("trackingUrl")} onChange={changeField} type="url" placeholder="https://carrier.example/track/…" />
            <Field label="ESTIMATED DELIVERY (OPTIONAL)" name="estimatedDeliveryAt" value={fieldValue("estimatedDeliveryAt")} onChange={changeField} type="date" min={minimumDeliveryDate || undefined} />
            <div className="seller-form-footer"><span className="seller-muted">{readyOrders.length} eligible orders</span><ActionButton type="submit" disabled={busy || readyOrders.length === 0}>{busy ? "Creating…" : "Create shipment"} <span>↗</span></ActionButton></div>
          </form>
          <aside className="seller-form-aside"><span className="seller-kicker">A SMALL REMINDER</span><h3>Good service<br /><em>travels with it.</em></h3><p>Use the carrier’s real tracking number. Each milestone is recorded in the delivery history and visible to the customer.</p><div className="seller-aside-rule" /><span className="seller-aside-caption">FROM YOUR HANDS TO THEIRS</span></aside>
        </section>
      </>
    );
  }

  if (section === "store") {
    const store = data.storefront;
    pageContent = (
      <section className="seller-form-layout">
        <form className="seller-panel seller-form-panel" onSubmit={submitPageForm}>
          <SectionHeading title={store ? "Your storefront profile" : "Open your storefront"} note="The store name, slug and description are required." />
          <Field label="STORE NAME" name="storeName" value={fieldValue("storeName")} onChange={changeField} required />
          <Field label="STORE ADDRESS / SLUG" name="slug" value={fieldValue("slug")} onChange={changeField} required placeholder="your-studio-name" hint="Lowercase letters, numbers and single hyphens." />
          <TextAreaField label="ABOUT YOUR STUDIO" name="description" value={fieldValue("description")} onChange={changeField} required rows={5} placeholder="Tell customers about your materials, process and point of view." />
          <div className="seller-form-grid"><Field label="LOCATION" name="location" value={fieldValue("location")} onChange={changeField} placeholder="City, country" /><Field label="CONTACT PHONE" name="contactPhone" value={fieldValue("contactPhone")} onChange={changeField} /></div>
          <div className="seller-form-grid"><Field label="LOGO IMAGE URL" name="logoUrl" value={fieldValue("logoUrl")} onChange={changeField} type="url" placeholder="https://…" /><Field label="BANNER IMAGE URL" name="bannerUrl" value={fieldValue("bannerUrl")} onChange={changeField} type="url" placeholder="https://…" /></div>
          <TextAreaField label="SHIPPING POLICY" name="shippingPolicy" value={fieldValue("shippingPolicy")} onChange={changeField} rows={3} placeholder="How do you prepare and dispatch orders?" />
          <TextAreaField label="RETURN POLICY" name="returnPolicy" value={fieldValue("returnPolicy")} onChange={changeField} rows={3} placeholder="What should customers know about returns?" />
          <div className="seller-form-grid"><Field label="WEBSITE (HTTPS)" name="website" value={fieldValue("website")} onChange={changeField} type="url" /><Field label="INSTAGRAM (HTTPS)" name="instagram" value={fieldValue("instagram")} onChange={changeField} type="url" /></div>
          <Field label="FACEBOOK (HTTPS)" name="facebook" value={fieldValue("facebook")} onChange={changeField} type="url" />
          <label className="seller-toggle"><input type="checkbox" checked={Boolean(form.isPublished)} onChange={(event) => setForm((current) => ({ ...current, isPublished: event.target.checked }))} /><span><strong>Publish this storefront</strong><small>Customers can discover it when this is turned on.</small></span></label>
          <div className="seller-form-footer"><span className="seller-muted">{store?.updatedAt ? "Last saved " + formatDate(store.updatedAt) : "Not published yet"}</span><ActionButton type="submit" disabled={busy}>{busy ? "Saving…" : "Save storefront"} <span>↗</span></ActionButton></div>
        </form>
        <aside className="seller-form-aside"><span className="seller-kicker">YOUR OWN LITTLE WORLD</span><h3>Make it feel<br /><em>like yours.</em></h3><p>A useful story and a few thoughtful details help customers understand the person and process behind each piece.</p><div className="seller-store-preview"><span className="seller-kicker">STOREFRONT STATUS</span><strong>{form.isPublished ? "Published" : "Unpublished"}</strong><span>kaaru · /{fieldValue("slug") || "your-studio"}</span></div></aside>
      </section>
    );
  }

  if (section === "earnings") {
    const earnings: Earnings | undefined = data.earnings;
    const entries: LedgerEntry[] = data.entries || [];
    pageContent = (
      <>
        <div className="seller-stat-grid seller-finance-stats">
          <StatCard label="Available balance" value={formatMoney(earnings?.availableBalance ?? 0)} note="Ready for a payout request" icon="৳" />
          <StatCard label="Reserved balance" value={formatMoney(earnings?.reservedBalance ?? 0)} note="Held for payout review" icon="◷" />
          <StatCard label="Lifetime earnings" value={formatMoney(earnings?.lifetimeEarnings ?? 0)} note="From completed, paid orders" icon="↗" />
          <StatCard label="Paid out" value={formatMoney(earnings?.paidOutTotal ?? 0)} note="Successfully transferred" icon="✓" />
        </div>
        <section className="seller-panel seller-table-panel">
          <SectionHeading title="Your financial ledger" note="Each entry is recorded by the server. Amounts are shown in BDT." action={<Link href="/seller/payouts" className="seller-text-link">Request a payout ↗</Link>} />
          {entries.length ? <div className="seller-table-scroll"><table className="seller-table"><thead><tr><th>ENTRY</th><th>REFERENCE</th><th>DATE</th><th className="seller-align-right">AMOUNT</th></tr></thead><tbody>{entries.map((entry) => <tr key={entry.id}><td><strong>{readable(entry.type)}</strong><small className="seller-cell-note">{entry.note}</small></td><td>{entry.orderId ? "Order #" + entry.orderId.slice(-8).toUpperCase() : entry.payoutId ? "Payout #" + entry.payoutId.slice(-8).toUpperCase() : "—"}</td><td>{formatDate(entry.createdAt)}</td><td className={"seller-align-right " + (entry.amount < 0 ? "seller-negative-amount" : "seller-positive-amount")}>{formatMoney(entry.amount)}</td></tr>)}</tbody></table></div> : <EmptyState title="Your ledger is quiet for now." note="Completed paid orders and payout activity will be recorded here." />}
        </section>
      </>
    );
  }

  if (section === "payouts") {
    const earnings: Earnings | undefined = data.earnings;
    const payouts: Payout[] = data.payouts || [];
    pageContent = (
      <>
        <section className="seller-payout-intro"><div><span className="seller-kicker">AVAILABLE TO REQUEST</span><strong>{formatMoney(earnings?.availableBalance ?? 0)}</strong><p>Funds are reserved when a request is submitted, so the available amount updates immediately.</p></div><Link href="/seller/earnings" className="seller-text-link">View earnings ledger ↗</Link></section>
        <section className="seller-form-layout">
          <form className="seller-panel seller-form-panel" onSubmit={submitPageForm}>
            <SectionHeading title="Request a payout" note="Choose where the transfer should be sent." />
            <Field label="AMOUNT (BDT)" name="amount" value={fieldValue("amount")} onChange={changeField} type="number" min="0.01" step="0.01" required />
            <label className="seller-field"><span>TRANSFER METHOD</span><select name="method" value={fieldValue("method") || "bkash"} onChange={(event) => changeField("method", event.target.value)}><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="bank_transfer">Bank transfer</option></select></label>
            <Field label="ACCOUNT HOLDER NAME" name="accountName" value={fieldValue("accountName")} onChange={changeField} required />
            <Field label="ACCOUNT / WALLET NUMBER" name="accountNumber" value={fieldValue("accountNumber")} onChange={changeField} required />
            {fieldValue("method") === "bank_transfer" ? <Field label="BANK NAME" name="bankName" value={fieldValue("bankName")} onChange={changeField} required /> : null}
            <TextAreaField label="NOTE (OPTIONAL)" name="note" value={fieldValue("note")} onChange={changeField} rows={2} placeholder="Anything the finance team should know?" />
            <div className="seller-form-footer"><span className="seller-muted">Account details are encrypted by the server.</span><ActionButton type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit request"} <span>↗</span></ActionButton></div>
          </form>
          <aside className="seller-form-aside"><span className="seller-kicker">BEFORE YOU SEND</span><h3>One careful<br /><em>last look.</em></h3><p>Check the account name and number before submitting. Your submitted destination is protected and later displayed in masked form.</p><div className="seller-aside-rule" /><span className="seller-aside-caption">AVAILABLE BALANCE · {formatMoney(earnings?.availableBalance ?? 0)}</span></aside>
        </section>
        <section className="seller-panel seller-table-panel">
          <SectionHeading title="Payout history" note="Follow requests from submission through review." />
          {payouts.length ? <div className="seller-table-scroll"><table className="seller-table"><thead><tr><th>REQUEST</th><th>DESTINATION</th><th>SUBMITTED</th><th>STATUS</th><th className="seller-align-right">AMOUNT</th></tr></thead><tbody>{payouts.map((payout) => <tr key={payout.id}><td><strong>#{payout.id.slice(-8).toUpperCase()}</strong><small className="seller-cell-note">{payout.method.replaceAll("_", " ")}</small></td><td>{payout.accountName}<small className="seller-cell-note">{payout.accountNumberMasked}{payout.bankName ? " · " + payout.bankName : ""}</small></td><td>{formatDate(payout.createdAt)}</td><td><StatusPill status={payout.status} />{payout.reviewNote ? <small className="seller-cell-note">{payout.reviewNote}</small> : null}</td><td className="seller-align-right">{formatMoney(payout.amount)}</td></tr>)}</tbody></table></div> : <EmptyState title="No payout requests yet." note="Your first request will appear here with its review history." />}
        </section>
      </>
    );
  }

  if (section === "inventory") {
    const products: Product[] = data.products || [];
    const movements: Movement[] = data.movements || [];
    const totalUnits = products.reduce((sum, product) => sum + product.stock, 0);
    const lowStock = products.filter((product) => product.stock > 0 && product.stock <= 5).length;
    pageContent = (
      <>
        <div className="seller-inventory-strip"><div><span>PRODUCTS</span><strong>{products.length}</strong></div><div><span>UNITS AVAILABLE</span><strong>{totalUnits}</strong></div><div><span>LOW STOCK · 1–5</span><strong>{lowStock}</strong></div><div><span>OUT OF STOCK</span><strong>{products.filter((product) => product.stock === 0).length}</strong></div></div>
        <section className="seller-form-layout">
          <form className="seller-panel seller-form-panel" onSubmit={submitPageForm}>
            <SectionHeading title="Adjust a stock count" note="Every change needs a reason and is written to the movement history." />
            <label className="seller-field"><span>PRODUCT</span><select name="productId" value={fieldValue("productId")} onChange={(event) => changeField("productId", event.target.value)} required><option value="">Choose a product</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · {product.stock} available</option>)}</select></label>
            <Field label="QUANTITY CHANGE" name="quantityChange" value={fieldValue("quantityChange")} onChange={changeField} type="number" step="1" required hint="Use a positive number to add stock or a negative number to reduce it." />
            <TextAreaField label="REASON FOR ADJUSTMENT" name="reason" value={fieldValue("reason")} onChange={changeField} required rows={3} placeholder="e.g. Counted 4 additional finished pieces." />
            <div className="seller-form-footer"><span className="seller-muted">Stock can never fall below zero.</span><ActionButton type="submit" disabled={busy || products.length === 0}>{busy ? "Recording…" : "Record adjustment"} <span>↗</span></ActionButton></div>
          </form>
          <aside className="seller-form-aside"><span className="seller-kicker">INVENTORY PRINCIPLE</span><h3>Count it once.<br /><em>Record it well.</em></h3><p>Customer orders, cancellations and manual adjustments all contribute to an auditable stock history.</p><div className="seller-aside-rule" /><span className="seller-aside-caption">YOUR STOCK · YOUR RECORD</span></aside>
        </section>
        <section className="seller-panel seller-table-panel">
          <SectionHeading title="Recent stock movements" note="Newest activity first." />
          {movements.length ? <div className="seller-table-scroll"><table className="seller-table"><thead><tr><th>PIECE</th><th>CHANGE</th><th>BEFORE → AFTER</th><th>REASON</th><th>DATE</th></tr></thead><tbody>{movements.map((movement) => <tr key={movement.id}><td><strong>{movement.productName}</strong><small className="seller-cell-note">{readable(movement.action)}</small></td><td className={movement.quantityChange < 0 ? "seller-negative-amount" : "seller-positive-amount"}>{movement.quantityChange > 0 ? "+" : ""}{movement.quantityChange}</td><td>{movement.stockBefore} → {movement.stockAfter}</td><td>{movement.reason}</td><td>{formatDate(movement.createdAt)}</td></tr>)}</tbody></table></div> : <EmptyState title="No movement recorded yet." note="Initial product stock and future adjustments will appear here." />}
        </section>
      </>
    );
  }

  if (authLoading) {
    return <main className="seller-gate"><div className="seller-gate-card"><span className="seller-spinner" /><p>Opening your studio…</p></div></main>;
  }

  if (!user) {
    return <main className="seller-gate"><div className="seller-gate-card"><BrandMark /><span className="seller-kicker">SELLER ACCESS</span><h1>Your studio<br /><em>is just inside.</em></h1><p>{authError || "Sign in with your seller account to continue."}</p><Link href="/login" className="seller-button seller-button--primary">Sign in to Kaaru <span>↗</span></Link><Link href="/" className="seller-gate-back">Back to the marketplace</Link></div></main>;
  }

  return (
    <div className="seller-shell">
      <aside className="seller-sidebar">
        <BrandMark />
        <div className="seller-sidebar-rule" />
        <div className="seller-nav">
          {NAV_GROUPS.map((group) => <div className="seller-nav-group" key={group.label}>
            <span className="seller-nav-label">{group.label}</span>
            {group.items.map((item) => <Link key={item.href} href={item.href} className={"seller-nav-link" + (section === item.section ? " is-active" : "")} aria-current={section === item.section ? "page" : undefined}><span className="seller-nav-icon">{item.icon}</span><span>{item.label}</span>{section === item.section ? <i /> : null}</Link>)}
          </div>)}
        </div>
        <div className="seller-sidebar-bottom"><span className="seller-sidebar-dot" /><div><strong>Made by hand.</strong><small>Managed with care.</small></div><span className="seller-sidebar-edition">NO. 01</span></div>
      </aside>
      <div className="seller-main">
        <header className="seller-topbar">
          <div><span className="seller-topbar-overline">KAARU / SELLER STUDIO</span><span className="seller-topbar-breadcrumb">{meta.eyebrow}</span></div>
          <div className="seller-topbar-user"><span className="seller-avatar">{user.name.trim().slice(0, 1).toUpperCase()}</span><span><strong>{user.name}</strong><small>Seller account</small></span><Link href="/" aria-label="Return to marketplace" title="Return to marketplace">↗</Link><button type="button" onClick={() => void handleSignOut()} disabled={isSigningOut} className="seller-text-link" style={{border:0,background:"transparent",cursor:"pointer",font:"inherit"}}>{isSigningOut ? "Signing out…" : "Sign out"}</button></div>
        </header>
        <main className="seller-content">
          <div className="seller-page-heading"><div><span className="seller-kicker">{meta.eyebrow}</span><h1>{meta.title}</h1><p>{meta.description}</p></div>{headerAction}</div>
          {pageError ? <div className="seller-alert seller-alert--error" role="alert"><span>!</span>{pageError}<button type="button" onClick={() => void refresh()}>Try again</button></div> : null}
          {notice ? <div className="seller-alert seller-alert--success" role="status"><span>✓</span>{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss message">×</button></div> : null}
          {isPageLoading ? <div className="seller-loading"><span className="seller-spinner" /><p>Gathering the latest from your studio…</p></div> : pageContent}
          <footer className="seller-footer"><span>KAARU · OBJECTS WITH ORIGIN</span><span>Made slowly. Managed thoughtfully.</span></footer>
        </main>
      </div>
    </div>
  );
}

function OrdersTable({ orders, userId, onAction, busy, compact = false }: {
  orders: Order[];
  userId: string;
  onAction: (orderId: string, status: "approved" | "cancelled" | "completed") => void;
  busy: boolean;
  compact?: boolean;
}) {
  if (!orders.length) {
    return <EmptyState title="No orders to show yet." note="When a customer places an order for your work, it will appear here." />;
  }

  return (
    <div className="seller-table-scroll"><table className="seller-table">
      <thead><tr><th>ORDER</th><th>ITEMS</th><th>DATE</th><th>PAYMENT</th><th>STATUS</th>{!compact ? <th /> : null}</tr></thead>
      <tbody>{orders.map((order) => {
        const last = order.statusHistory[order.statusHistory.length - 1];
        const sellerDeclined = order.status === "cancelled" && last?.actorId === userId;
        const label = sellerDeclined ? "Declined" : readable(order.status);
        return <tr key={order.id}>
          <td><strong>#{order.id.slice(-8).toUpperCase()}</strong><small className="seller-cell-note">{order.phone}</small></td>
          <td><strong>{order.items.length} {order.items.length === 1 ? "piece" : "pieces"}</strong><small className="seller-cell-note">{order.items.slice(0, 2).map((item) => item.name).join(", ")}{order.items.length > 2 ? " +" + (order.items.length - 2) : ""}</small></td>
          <td>{formatDate(order.statusHistory[0]?.at)}</td>
          <td><strong>{formatMoney(order.total)}</strong><small className="seller-cell-note">{readable(order.payment.status)}</small></td>
          <td><StatusPill status={sellerDeclined ? "rejected" : order.status} /></td>
          {!compact ? <td><div className="seller-row-actions seller-order-actions">
            {order.status === "paid" && order.payment.status === "paid" ? <><button type="button" onClick={() => onAction(order.id, "approved")} disabled={busy}>Approve</button><button type="button" className="is-danger" onClick={() => onAction(order.id, "cancelled")} disabled={busy}>Decline</button></> : null}
            {order.status === "approved" ? <button type="button" onClick={() => onAction(order.id, "completed")} disabled={busy}>Mark complete</button> : null}
            <Link href={"/seller/shipments"}>Delivery</Link>
          </div></td> : null}
        </tr>;
      })}</tbody>
    </table></div>
  );
}
