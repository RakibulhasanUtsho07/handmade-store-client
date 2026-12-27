"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { getCurrentUser, logoutCurrentUser } from "@/lib/auth-api";
import type { AuthUser } from "@/lib/auth-api";

type AdminSection = "overview" | "users" | "payments" | "refunds" | "payouts" | "inventory";
type PageData = Record<string, unknown> | null;

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "customer" | "seller" | "admin";
  isBlocked: boolean;
}

interface DashboardStats {
  role: string;
  period: string;
  generatedAt: string;
  orders: { total: number; byStatus: Record<string, number> };
  payments: { total: number; byStatus: Record<string, number> };
  financials: {
    currency: "BDT";
    grossRevenue: number;
    paidOrderCount: number;
    averageOrderValue: number;
    trend: Array<{ date: string; paidOrders: number; revenue: number }>;
    topProducts?: Array<{ productId: string; name: string; unitsSold: number; revenue: number }>;
  };
  products?: { total: number; inStock: number; outOfStock: number };
  users?: { total: number; customers: number; sellers: number; admins: number; blocked: number };
}

interface PaymentRecord {
  orderId: string;
  customer: { id: string; name: string; email: string } | null;
  sellerId: string;
  items: Array<{ productId: string; name: string; price: number; quantity: number }>;
  total: number;
  orderStatus: string;
  createdAt: string;
  payment: {
    transactionId: string;
    validationId: string | null;
    bankTransactionId: string | null;
    status: string;
    amount: number;
    currency: "BDT";
    paidAt: string | null;
    riskLevel: number | null;
    riskTitle: string | null;
    review: { status: string; note: string; reviewedBy: string; reviewedAt: string } | null;
    refund: {
      status: string;
      amount: number;
      currency: "BDT";
      reason: string;
      reference: string | null;
      refundTransactionId: string | null;
      refundReferenceId: string | null;
      gatewayStatus: string | null;
      requestedAt: string | null;
      updatedAt: string | null;
      initiatedAt: string | null;
      refundedAt: string | null;
      lastCheckedAt: string | null;
      lastError: string | null;
    } | null;
    auditHistory: Array<{ action: string; actorId: string | null; note: string; reference: string | null; at: string }>;
  };
}

interface PayoutRecord {
  id: string;
  sellerId: string;
  amount: number;
  currency: "BDT";
  method: string;
  accountName: string;
  accountNumberMasked: string;
  accountNumber?: string;
  bankName: string | null;
  note: string | null;
  status: string;
  history: Array<{ action: string; actorId: string; note: string; reference: string | null; at: string }>;
  reviewNote: string | null;
  payoutReference: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface InventoryProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  seller: { id: string; name: string; email: string } | null;
  createdAt: string | null;
}

interface InventorySummary {
  totalProducts: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
  totalUnits: number;
  stockValue: number;
}

interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  sellerId: string;
  actorId: string | null;
  orderId: string | null;
  action: string;
  quantityChange: number;
  stockBefore: number;
  stockAfter: number;
  reason: string;
  createdAt: string;
}

interface AdminWorkspaceProps {
  section: AdminSection;
}

const API_ROOT = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000").replace(/\/+$/, "");
const PAGE_SIZE = 20;

const PAGE_META: Record<AdminSection, { eyebrow: string; title: string; description: string }> = {
  overview: {
    eyebrow: "THE MARKETPLACE",
    title: "A considered view of Kaaru.",
    description: "The people, pieces and payments that keep the marketplace moving.",
  },
  users: {
    eyebrow: "THE COMMUNITY",
    title: "People behind the pieces.",
    description: "Look after customer and maker accounts with clear, accountable controls.",
  },
  payments: {
    eyebrow: "MONEY IN",
    title: "Payment review.",
    description: "Review payment activity and resolve flagged transactions with an audit trail.",
  },
  refunds: {
    eyebrow: "MONEY BACK",
    title: "Refund desk.",
    description: "Follow each refund through the payment gateway. Final status is always gateway-confirmed.",
  },
  payouts: {
    eyebrow: "MONEY OUT",
    title: "Maker payouts.",
    description: "Review maker requests, reserve balances and record verified transfers.",
  },
  inventory: {
    eyebrow: "THE COLLECTION",
    title: "A view of every shelf.",
    description: "Monitor the live catalogue, stock health and the movements behind each change.",
  },
};

const NAV_ITEMS: Array<{ section: AdminSection; label: string; href: string; mark: string }> = [
  { section: "overview", label: "Overview", href: "/admin", mark: "◫" },
  { section: "users", label: "People & access", href: "/admin/users", mark: "⌘" },
  { section: "payments", label: "Payments", href: "/admin/payments", mark: "↙" },
  { section: "refunds", label: "Refunds", href: "/admin/refunds", mark: "↗" },
  { section: "payouts", label: "Maker payouts", href: "/admin/payouts", mark: "৳" },
  { section: "inventory", label: "Inventory", href: "/admin/inventory", mark: "▦" },
];

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;

  try {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (init.body) headers.set("Content-Type", "application/json");
    response = await fetch(API_ROOT + path, {
      ...init,
      credentials: "include",
      cache: "no-store",
      headers,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new Error("Kaaru could not reach the store service. Check the connection and try again.");
  }

  let envelope: ApiEnvelope<T>;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new Error("The server returned an unreadable response.");
  }

  if (!response.ok || envelope.success !== true) {
    throw new Error(
      typeof envelope.message === "string"
        ? envelope.message
        : "The request could not be completed.",
    );
  }

  return envelope.data as T;
}

const money = (amount: number): string =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);

const dateLabel = (value?: string | null): string => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
};

const dateTimeLabel = (value?: string | null): string => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(date);
};

const words = (value?: string | null): string =>
  (value || "—")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const toneFor = (value: string): string => {
  if (["paid", "approved", "completed", "refunded", "delivered", "in_stock"].includes(value)) return "good";
  if (["requested", "pending", "processing", "under_review", "low_stock", "due"].includes(value)) return "watch";
  if (["rejected", "cancelled", "failed", "out_of_stock", "blocked"].includes(value)) return "bad";
  return "quiet";
};

function Status({ value }: { value: string }) {
  return <span className={"admin-status admin-status--" + toneFor(value)}>{words(value)}</span>;
}

function Brand() {
  return (
    <Link href="/" className="admin-brand" aria-label="Kaaru home">
      <span className="admin-brand-symbol"><i /></span>
      <span className="admin-brand-word">kaaru</span>
      <span className="admin-brand-note">MARKETPLACE OFFICE</span>
    </Link>
  );
}

function Metric({
  label,
  value,
  note,
  mark,
  detail,
}: {
  label: string;
  value: string;
  note: string;
  mark: string;
  detail?: string;
}) {
  return (
    <article className="admin-metric">
      <div className="admin-metric-top">
        <span>{label}</span>
        <span className="admin-metric-mark">{mark}</span>
      </div>
      <strong>{value}</strong>
      <p>{note}</p>
      {detail ? <small>{detail}</small> : null}
    </article>
  );
}

function SectionTitle({ title, note, action }: { title: string; note?: string; action?: ReactNode }) {
  return (
    <div className="admin-section-title">
      <div><h2>{title}</h2>{note ? <p>{note}</p> : null}</div>
      {action}
    </div>
  );
}

function Empty({
  title,
  note,
}: {
  title: string;
  note: string;
}) {
  return (
    <div className="admin-empty">
      <span aria-hidden="true">✳</span>
      <h3>{title}</h3>
      <p>{note}</p>
    </div>
  );
}

function SearchBox({
  value,
  onChange,
  onSubmit,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  placeholder: string;
}) {
  return (
    <form className="admin-search" onSubmit={onSubmit}>
      <span aria-hidden="true">⌕</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      <button type="submit">Search</button>
    </form>
  );
}

function Pager({
  page,
  pagination,
  onPage,
}: {
  page: number;
  pagination?: Pagination;
  onPage: (page: number) => void;
}) {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <div className="admin-pager">
      <span>{pagination.total.toLocaleString("en-BD")} records · Page {page} of {pagination.totalPages}</span>
      <div>
        <button type="button" onClick={() => onPage(Math.max(1, page - 1))} disabled={page <= 1}>Previous</button>
        <button type="button" onClick={() => onPage(Math.min(pagination.totalPages, page + 1))} disabled={page >= pagination.totalPages}>Next</button>
      </div>
    </div>
  );
}

function TableFrame({ children }: { children: ReactNode }) {
  return <div className="admin-table-frame"><table>{children}</table></div>;
}

export default function AdminWorkspace({ section }: AdminWorkspaceProps) {
  const meta = PAGE_META[section];
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PageData>(null);
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [page, setPage] = useState(1);
  const [period, setPeriod] = useState("30d");
  const [roleFilter, setRoleFilter] = useState("");
  const [blockFilter, setBlockFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);
  const [selectedPayout, setSelectedPayout] = useState<PayoutRecord | null>(null);
  const [actionNote, setActionNote] = useState("Reviewed by the Kaaru marketplace team.");
  const [payoutReference, setPayoutReference] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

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

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        if (currentUser.role !== "admin") {
          setAuthError("This area is reserved for Kaaru administrators. Sign in with an admin account to continue.");
          return;
        }
        setUser(currentUser);
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthError(error instanceof Error ? error.message : "Please sign in to open the marketplace office.");
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) return;

    let active = true;
    const task = window.setTimeout(() => {
      void (async () => {
        setLoading(true);
        setPageError("");
        try {
          const params = new URLSearchParams({
            page: String(page),
            limit: String(PAGE_SIZE),
          });
          if (searchQuery) params.set("search", searchQuery);

          let nextData: PageData = null;

          if (section === "overview") {
            const response = await adminRequest<{ stats: DashboardStats }>(
              "/api/dashboard/stats?period=" + period,
            );
            nextData = { stats: response.stats };
          } else if (section === "users") {
            if (roleFilter) params.set("role", roleFilter);
            if (blockFilter) params.set("isBlocked", blockFilter);
            const response = await adminRequest<{ users: AdminUser[]; pagination: Pagination }>(
              "/api/admin/users?" + params.toString(),
            );
            nextData = response as unknown as PageData;
          } else if (section === "payments") {
            if (statusFilter) params.set("status", statusFilter);
            const response = await adminRequest<{ payments: PaymentRecord[]; pagination: Pagination }>(
              "/api/admin/payments?" + params.toString(),
            );
            nextData = response as unknown as PageData;
          } else if (section === "refunds") {
            if (statusFilter) params.set("status", statusFilter);
            const response = await adminRequest<{ refunds: PaymentRecord[]; pagination: Pagination }>(
              "/api/admin/refunds?" + params.toString(),
            );
            nextData = response as unknown as PageData;
          } else if (section === "payouts") {
            if (statusFilter) params.set("status", statusFilter);
            const response = await adminRequest<{ payouts: PayoutRecord[]; pagination: Pagination }>(
              "/api/admin/payouts?" + params.toString(),
            );
            nextData = response as unknown as PageData;
          } else if (section === "inventory") {
            params.set("stock", stockFilter);
            const [inventory, movementData] = await Promise.all([
              adminRequest<{
                products: InventoryProduct[];
                summary: InventorySummary;
                pagination: Pagination;
                lowStockThreshold: number;
              }>("/api/admin/inventory?" + params.toString()),
              adminRequest<{ movements: InventoryMovement[]; pagination: Pagination }>(
                "/api/inventory/movements?page=1&limit=8",
              ),
            ]);
            nextData = {
              ...inventory,
              movements: movementData.movements,
            };
          }

          if (active) setData(nextData);
        } catch (error) {
          if (active) {
            setPageError(error instanceof Error ? error.message : "This part of the marketplace could not be loaded.");
          }
        } finally {
          if (active) setLoading(false);
        }
      })();
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(task);
    };
  }, [
    user,
    section,
    page,
    period,
    roleFilter,
    blockFilter,
    statusFilter,
    stockFilter,
    searchQuery,
    refreshKey,
  ]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchQuery(searchDraft.trim());
  }

  function refresh() {
    setRefreshKey((value) => value + 1);
  }

  async function mutate(
    path: string,
    method: "POST" | "PATCH",
    body: Record<string, unknown>,
    successMessage: string,
    identifier = "",
  ) {
    setBusy(true);
    setBusyId(identifier);
    setPageError("");
    setNotice("");
    try {
      await adminRequest(path, { method, body: JSON.stringify(body) });
      setNotice(successMessage);
      setSelectedPayment(null);
      setSelectedPayout(null);
      setActionNote("Reviewed by the Kaaru marketplace team.");
      setPayoutReference("");
      refresh();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "The action could not be completed.");
    } finally {
      setBusy(false);
      setBusyId("");
    }
  }

  async function inspectPayment(orderId: string) {
    setBusy(true);
    setPageError("");
    try {
      const response = await adminRequest<{ payment: PaymentRecord }>(
        "/api/admin/payments/" + encodeURIComponent(orderId),
      );
      setSelectedPayment(response.payment);
      setActionNote("Reviewed by the Kaaru marketplace team.");
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Payment details could not be loaded.");
    } finally {
      setBusy(false);
    }
  }

  async function inspectPayout(payoutId: string) {
    setBusy(true);
    setPageError("");
    try {
      const response = await adminRequest<{ payout: PayoutRecord }>(
        "/api/admin/payouts/" + encodeURIComponent(payoutId),
      );
      setSelectedPayout(response.payout);
      setActionNote("Reviewed by the Kaaru marketplace team.");
      setPayoutReference("");
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Payout details could not be loaded.");
    } finally {
      setBusy(false);
    }
  }

  const pagination = data?.pagination as Pagination | undefined;
  const users = (data?.users as AdminUser[] | undefined) ?? [];
  const payments = (data?.payments as PaymentRecord[] | undefined) ?? [];
  const refunds = (data?.refunds as PaymentRecord[] | undefined) ?? [];
  const payouts = (data?.payouts as PayoutRecord[] | undefined) ?? [];
  const inventoryProducts = (data?.products as InventoryProduct[] | undefined) ?? [];
  const inventorySummary = data?.summary as InventorySummary | undefined;
  const movements = (data?.movements as InventoryMovement[] | undefined) ?? [];
  const stats = data?.stats as DashboardStats | undefined;

  if (authLoading) {
    return <main className="admin-gate"><span className="admin-loader-mark">✳</span><p>Opening the marketplace office…</p></main>;
  }

  if (authError || !user) {
    return (
      <main className="admin-gate">
        <span className="admin-loader-mark">✳</span>
        <p className="admin-kicker">KAARU / MARKETPLACE OFFICE</p>
        <h1>This room is<br /><em>for the stewards.</em></h1>
        <p>{authError || "Please sign in with an administrator account."}</p>
        <Link className="admin-button admin-button--primary" href="/login">Return to sign in <span aria-hidden="true">↗</span></Link>
      </main>
    );
  }

  const renderOverview = () => {
    const trend = stats?.financials.trend ?? [];
    const maxRevenue = Math.max(1, ...trend.map((point) => point.revenue));
    const topProducts = stats?.financials.topProducts ?? [];
    const statusCounts = stats?.orders.byStatus ?? {};

    return (
      <>
        <section className="admin-overview-hero" aria-labelledby="admin-overview-hero-title">
          <div className="admin-overview-hero-copy">
            <span className="admin-overview-hero-kicker">THE MARKETPLACE OFFICE · LIVE OVERVIEW</span>
            <h2 id="admin-overview-hero-title">Care for the<br /><em>whole marketplace.</em></h2>
            <p>Keep the people, pieces and payments moving with a clear view of what needs attention today.</p>
            <div className="admin-overview-hero-actions">
              <Link href="/admin/payments" className="admin-overview-hero-primary">
                Review payment queue
                <span>{(stats?.payments.byStatus.under_review ?? 0).toLocaleString("en-BD")} awaiting ↗</span>
              </Link>
              <Link href="/admin/users" className="admin-overview-hero-secondary">Meet the community ↗</Link>
            </div>
          </div>
          <div className="admin-overview-hero-art" aria-hidden="true">
            <span className="admin-overview-hero-orbit admin-overview-hero-orbit--outer" />
            <span className="admin-overview-hero-orbit admin-overview-hero-orbit--inner" />
            <span className="admin-overview-hero-spark">✳</span>
            <div className="admin-overview-hero-counter">
              <span>PAYMENTS TO REVIEW</span>
              <strong>{(stats?.payments.byStatus.under_review ?? 0).toLocaleString("en-BD")}</strong>
              <small>Marketplace stewardship</small>
            </div>
          </div>
          <div className="admin-overview-hero-foot">
            <span>KAARU · OBJECTS WITH ORIGIN</span>
            <span>BUILT AROUND PEOPLE, NOT VOLUME</span>
          </div>
        </section>

        <div className="admin-metrics admin-metrics--six">
          <Metric label="Gross revenue" value={money(stats?.financials.grossRevenue ?? 0)} note="Paid orders in the selected period" mark="৳" />
          <Metric label="Orders" value={(stats?.orders.total ?? 0).toLocaleString("en-BD")} note="All order records" mark="↗" />
          <Metric label="People" value={(stats?.users?.total ?? 0).toLocaleString("en-BD")} note="Registered marketplace accounts" mark="⌘" />
          <Metric label="Makers" value={(stats?.users?.sellers ?? 0).toLocaleString("en-BD")} note="Seller accounts" mark="◇" />
          <Metric label="Pieces listed" value={(stats?.products?.total ?? 0).toLocaleString("en-BD")} note="Products across all makers" mark="▦" />
          <Metric label="Needs review" value={(stats?.payments.byStatus.under_review ?? 0).toLocaleString("en-BD")} note="Payments waiting for a decision" mark="!" />
        </div>

        <div className="admin-overview-grid">
          <section className="admin-panel admin-chart-panel">
            <SectionTitle title="Revenue, day by day" note="Paid order value · BDT" action={
              <select className="admin-select" value={period} onChange={(event) => { setPeriod(event.target.value); setPage(1); }}>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            } />
            {trend.length > 0 ? (
              <div className="admin-chart" aria-label="Daily paid revenue chart">
                <div className="admin-chart-grid">
                  {trend.slice(-14).map((point) => (
                    <div className="admin-chart-column" key={point.date} title={dateLabel(point.date) + " · " + money(point.revenue)}>
                      <div className="admin-chart-bar-track">
                        <span className="admin-chart-bar" style={{ height: Math.max(5, (point.revenue / maxRevenue) * 100) + "%" }} />
                      </div>
                      <small>{point.date.slice(8)}</small>
                    </div>
                  ))}
                </div>
                <div className="admin-chart-foot"><span>Daily total · Bangladesh time</span><strong>{money(stats?.financials.grossRevenue ?? 0)}</strong></div>
              </div>
            ) : (
              <Empty title="No paid orders in this window." note="The revenue line will appear when a paid order is recorded." />
            )}
          </section>

          <section className="admin-panel admin-status-panel">
            <SectionTitle title="Order pulse" note="Current order states" />
            {Object.entries(statusCounts).map(([status, count]) => {
              const total = Math.max(1, stats?.orders.total ?? 0);
              return (
                <div className="admin-pulse-row" key={status}>
                  <div><span>{words(status)}</span><strong>{count.toLocaleString("en-BD")}</strong></div>
                  <span className="admin-pulse-track"><i style={{ width: Math.min(100, (count / total) * 100) + "%" }} /></span>
                </div>
              );
            })}
            <div className="admin-panel-foot">
              <span>Average order value</span>
              <strong>{money(stats?.financials.averageOrderValue ?? 0)}</strong>
            </div>
          </section>
        </div>

        <section className="admin-panel">
          <SectionTitle title="Pieces finding their people" note="Top products by units sold in the selected period" action={<Link href="/admin/inventory" className="admin-text-link">View inventory ↗</Link>} />
          {topProducts.length > 0 ? (
            <TableFrame>
              <thead><tr><th>Piece</th><th>Units sold</th><th>Revenue</th></tr></thead>
              <tbody>
                {topProducts.map((product) => (
                  <tr key={product.productId}>
                    <td><strong>{product.name}</strong><small className="admin-row-note">Product · {product.productId.slice(-7)}</small></td>
                    <td>{product.unitsSold.toLocaleString("en-BD")}</td>
                    <td className="admin-amount">{money(product.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </TableFrame>
          ) : (
            <Empty title="The shelves are waiting." note="Product performance will appear as customers place paid orders." />
          )}
        </section>
      </>
    );
  };

  const renderUsers = () => (
    <>
      <div className="admin-toolbar">
        <SearchBox value={searchDraft} onChange={setSearchDraft} onSubmit={submitSearch} placeholder="Find a person by name or email" />
        <div className="admin-filter-row">
          <select className="admin-select" value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setPage(1); }}>
            <option value="">All roles</option><option value="customer">Customers</option><option value="seller">Sellers</option><option value="admin">Admins</option>
          </select>
          <select className="admin-select" value={blockFilter} onChange={(event) => { setBlockFilter(event.target.value); setPage(1); }}>
            <option value="">All account states</option><option value="false">Active only</option><option value="true">Blocked only</option>
          </select>
        </div>
      </div>

      <section className="admin-panel">
        <SectionTitle title="The community" note="Changing access revokes the account's existing sessions." />
        {users.length > 0 ? (
          <TableFrame>
            <thead><tr><th>Person</th><th>Role</th><th>Account</th><th className="admin-align-right">Stewardship</th></tr></thead>
            <tbody>
              {users.map((person) => (
                <tr key={person.id}>
                  <td><strong>{person.name}</strong><small className="admin-row-note">{person.email}</small></td>
                  <td><Status value={person.role} /></td>
                  <td><Status value={person.isBlocked ? "blocked" : "active"} /></td>
                  <td className="admin-align-right">
                    <div className="admin-inline-actions">
                      {person.role !== "admin" ? (
                        <button
                          className="admin-button admin-button--quiet admin-button--small"
                          disabled={busy || busyId === person.id || person.id === user.id}
                          onClick={() => void mutate(
                            "/api/admin/users/" + encodeURIComponent(person.id) + "/role",
                            "PATCH",
                            { role: person.role === "seller" ? "customer" : "seller" },
                            person.role === "seller" ? "Account role changed to customer." : "Account role changed to seller.",
                            person.id,
                          )}
                        >{person.role === "seller" ? "Make customer" : "Make seller"}</button>
                      ) : null}
                      {person.role !== "admin" ? (
                        <button
                          className={"admin-button admin-button--small " + (person.isBlocked ? "admin-button--quiet" : "admin-button--danger")}
                          disabled={busy || busyId === person.id || (person.id === user.id && !person.isBlocked)}
                          onClick={() => void mutate(
                            "/api/admin/users/" + encodeURIComponent(person.id) + "/block",
                            "PATCH",
                            { isBlocked: !person.isBlocked },
                            person.isBlocked ? "Account access restored." : "Account blocked and existing sessions revoked.",
                            person.id,
                          )}
                        >{person.isBlocked ? "Unblock" : "Block account"}</button>
                      ) : <span className="admin-protected-label">Protected</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableFrame>
        ) : (
          <Empty title="No matching accounts." note="Try a different name, email address or account filter." />
        )}
        <Pager page={page} pagination={pagination} onPage={setPage} />
      </section>
    </>
  );

  const renderPayments = () => (
    <>
      <div className="admin-toolbar">
        <SearchBox value={searchDraft} onChange={setSearchDraft} onSubmit={submitSearch} placeholder="Order, customer or transaction ID" />
        <select className="admin-select" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
          <option value="">Every payment status</option>
          <option value="under_review">Under review</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refund_due">Refund due</option><option value="refunded">Refunded</option>
        </select>
      </div>
      <section className="admin-panel">
        <SectionTitle title="Payment activity" note="Flagged payments can be approved or rejected after review." />
        {payments.length > 0 ? (
          <TableFrame>
            <thead><tr><th>Order / customer</th><th>Transaction</th><th>Amount</th><th>Status</th><th>Risk signal</th><th></th></tr></thead>
            <tbody>
              {payments.map((record) => (
                <tr key={record.orderId}>
                  <td><strong>#{record.orderId.slice(-8).toUpperCase()}</strong><small className="admin-row-note">{record.customer?.name ?? "Customer record unavailable"}</small></td>
                  <td><span className="admin-mono">{record.payment.transactionId}</span><small className="admin-row-note">{dateLabel(record.createdAt)}</small></td>
                  <td className="admin-amount">{money(record.payment.amount)}</td>
                  <td><Status value={record.payment.status} /></td>
                  <td>{record.payment.riskTitle || (record.payment.riskLevel !== null ? "Risk " + record.payment.riskLevel : "—")}</td>
                  <td><button className="admin-button admin-button--quiet admin-button--small" disabled={busy} onClick={() => void inspectPayment(record.orderId)}>Inspect</button></td>
                </tr>
              ))}
            </tbody>
          </TableFrame>
        ) : <Empty title="No payments in this view." note="Try another status or search term." />}
        <Pager page={page} pagination={pagination} onPage={setPage} />
      </section>

      {selectedPayment ? (
        <section className="admin-panel admin-detail-panel">
          <div className="admin-detail-heading">
            <div><span className="admin-overline">PAYMENT RECORD</span><h2>Order #{selectedPayment.orderId.slice(-8).toUpperCase()}</h2><p>{selectedPayment.customer?.name ?? "Customer"} · {selectedPayment.customer?.email ?? "No email on file"}</p></div>
            <button className="admin-button admin-button--quiet admin-button--small" onClick={() => setSelectedPayment(null)}>Close details</button>
          </div>
          <div className="admin-detail-grid">
            <div><span>Gateway transaction</span><strong className="admin-mono">{selectedPayment.payment.transactionId}</strong></div>
            <div><span>Order total</span><strong>{money(selectedPayment.total)}</strong></div>
            <div><span>Payment state</span><strong><Status value={selectedPayment.payment.status} /></strong></div>
            <div><span>Order state</span><strong><Status value={selectedPayment.orderStatus} /></strong></div>
            <div><span>Risk assessment</span><strong>{selectedPayment.payment.riskTitle ?? "No risk title supplied"}</strong></div>
            <div><span>Paid at</span><strong>{dateTimeLabel(selectedPayment.payment.paidAt)}</strong></div>
          </div>
          <div className="admin-detail-columns">
            <div>
              <SectionTitle title="What was ordered" />
              {selectedPayment.items.map((item) => <div className="admin-detail-list-row" key={item.productId}><span>{item.name} × {item.quantity}</span><strong>{money(item.price * item.quantity)}</strong></div>)}
            </div>
            <div>
              <SectionTitle title="Review history" />
              {selectedPayment.payment.review ? <p className="admin-muted-copy">{selectedPayment.payment.review.note}<br /><small>{dateTimeLabel(selectedPayment.payment.review.reviewedAt)}</small></p> : <p className="admin-muted-copy">No review decision has been recorded.</p>}
              {selectedPayment.payment.status === "under_review" ? (
                <div className="admin-action-box">
                  <label className="admin-field"><span>Decision note</span><textarea value={actionNote} onChange={(event) => setActionNote(event.target.value)} rows={3} /></label>
                  <div className="admin-inline-actions">
                    <button className="admin-button admin-button--primary" disabled={busy || actionNote.trim().length < 3} onClick={() => void mutate("/api/admin/payments/" + selectedPayment.orderId + "/review", "POST", { decision: "approve", note: actionNote.trim() }, "Payment review approved.")}>Approve payment</button>
                    <button className="admin-button admin-button--danger" disabled={busy || actionNote.trim().length < 3} onClick={() => void mutate("/api/admin/payments/" + selectedPayment.orderId + "/review", "POST", { decision: "reject", note: actionNote.trim() }, "Payment rejected; refund is now due.")}>Reject payment</button>
                  </div>
                </div>
              ) : <p className="admin-muted-copy">This payment is not waiting for a manual review decision.</p>}
            </div>
          </div>
          <div className="admin-audit-list">
            <SectionTitle title="Activity trail" note="Recorded payment events from the server." />
            {selectedPayment.payment.auditHistory.length > 0 ? selectedPayment.payment.auditHistory.map((event, index) => (
              <div className="admin-audit-row" key={event.action + event.at + index}><span className="admin-audit-dot" /><div><strong>{words(event.action)}</strong><p>{event.note}</p><small>{dateTimeLabel(event.at)}{event.reference ? " · " + event.reference : ""}</small></div></div>
            )) : <p className="admin-muted-copy">No payment audit events have been recorded.</p>}
          </div>
        </section>
      ) : null}
    </>
  );

  const renderRefunds = () => (
    <>
      <div className="admin-toolbar">
        <SearchBox value={searchDraft} onChange={setSearchDraft} onSubmit={submitSearch} placeholder="Order, customer or transaction ID" />
        <select className="admin-select" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
          <option value="">Every refund state</option><option value="due">Due</option><option value="processing">Processing</option><option value="refunded">Refunded</option><option value="failed">Failed</option>
        </select>
      </div>
      <section className="admin-panel">
        <SectionTitle title="Refund obligations" note="The gateway—not the dashboard—determines whether money has been refunded." />
        {refunds.length > 0 ? (
          <TableFrame>
            <thead><tr><th>Order / customer</th><th>Refund reference</th><th>Amount</th><th>Refund state</th><th>Requested</th><th></th></tr></thead>
            <tbody>
              {refunds.map((record) => (
                <tr key={record.orderId}>
                  <td><strong>#{record.orderId.slice(-8).toUpperCase()}</strong><small className="admin-row-note">{record.customer?.name ?? "Customer record unavailable"}</small></td>
                  <td><span className="admin-mono">{record.payment.refund?.refundReferenceId ?? record.payment.refund?.refundTransactionId ?? "Not initiated"}</span></td>
                  <td className="admin-amount">{money(record.payment.refund?.amount ?? record.payment.amount)}</td>
                  <td><Status value={record.payment.refund?.status ?? record.payment.status} /></td>
                  <td>{dateLabel(record.payment.refund?.requestedAt)}</td>
                  <td><button className="admin-button admin-button--quiet admin-button--small" disabled={busy} onClick={() => void inspectPayment(record.orderId)}>Inspect</button></td>
                </tr>
              ))}
            </tbody>
          </TableFrame>
        ) : <Empty title="No refunds need attention." note="Refund records will appear here when a payment enters the refund lifecycle." />}
        <Pager page={page} pagination={pagination} onPage={setPage} />
      </section>

      {selectedPayment ? (
        <section className="admin-panel admin-detail-panel">
          <div className="admin-detail-heading">
            <div><span className="admin-overline">REFUND RECORD</span><h2>Order #{selectedPayment.orderId.slice(-8).toUpperCase()}</h2><p>{selectedPayment.customer?.name ?? "Customer"} · {money(selectedPayment.payment.refund?.amount ?? selectedPayment.payment.amount)}</p></div>
            <button className="admin-button admin-button--quiet admin-button--small" onClick={() => setSelectedPayment(null)}>Close details</button>
          </div>
          {selectedPayment.payment.refund ? (
            <>
              <div className="admin-detail-grid">
                <div><span>Refund state</span><strong><Status value={selectedPayment.payment.refund.status} /></strong></div>
                <div><span>Gateway state</span><strong>{words(selectedPayment.payment.refund.gatewayStatus)}</strong></div>
                <div><span>Refund reference</span><strong className="admin-mono">{selectedPayment.payment.refund.refundReferenceId ?? "Not assigned"}</strong></div>
                <div><span>Refund transaction</span><strong className="admin-mono">{selectedPayment.payment.refund.refundTransactionId ?? "Not assigned"}</strong></div>
                <div><span>Last checked</span><strong>{dateTimeLabel(selectedPayment.payment.refund.lastCheckedAt)}</strong></div>
                <div><span>Completed</span><strong>{dateTimeLabel(selectedPayment.payment.refund.refundedAt)}</strong></div>
              </div>
              {selectedPayment.payment.refund.lastError ? <p className="admin-inline-warning">{selectedPayment.payment.refund.lastError}</p> : null}
              <div className="admin-action-box">
                <label className="admin-field"><span>Gateway note</span><textarea value={actionNote} onChange={(event) => setActionNote(event.target.value)} rows={3} /></label>
                <div className="admin-inline-actions">
                  {selectedPayment.payment.refund.status !== "refunded" ? (
                    <button
                      className="admin-button admin-button--primary"
                      disabled={busy || actionNote.trim().length < 3}
                      onClick={() => void mutate(
                        "/api/admin/payments/" + selectedPayment.orderId + "/refund",
                        "PATCH",
                        { action: selectedPayment.payment.refund?.refundReferenceId ? "check" : "initiate", note: actionNote.trim() },
                        selectedPayment.payment.refund?.refundReferenceId ? "Refund status checked with the gateway." : "Refund initiation request sent to the gateway.",
                      )}
                    >{selectedPayment.payment.refund.refundReferenceId ? "Check gateway status" : "Initiate gateway refund"}</button>
                  ) : <Status value="refunded" />}
                </div>
                <small className="admin-helper">A successful request does not mark a refund complete. Kaaru records completion only after SSLCommerz confirms it.</small>
              </div>
            </>
          ) : <Empty title="No refund detail is attached." note="This order does not contain a refund record." />}
        </section>
      ) : null}
    </>
  );

  const renderPayouts = () => (
    <>
      <div className="admin-toolbar">
        <div className="admin-toolbar-copy"><strong>Maker settlement queue</strong><span>Bank and mobile wallet details are masked in list view.</span></div>
        <select className="admin-select" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
          <option value="">Every payout status</option><option value="requested">Requested</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="paid">Paid</option>
        </select>
      </div>
      <section className="admin-panel">
        <SectionTitle title="Payout requests" note="Approve to reserve funds, reject to release them, then record the transfer reference when paid." />
        {payouts.length > 0 ? (
          <TableFrame>
            <thead><tr><th>Maker account</th><th>Destination</th><th>Amount</th><th>Status</th><th>Requested</th><th></th></tr></thead>
            <tbody>
              {payouts.map((payout) => (
                <tr key={payout.id}>
                  <td><strong>Seller · {payout.sellerId.slice(-7)}</strong><small className="admin-row-note">{payout.accountName}</small></td>
                  <td><strong>{words(payout.method)}</strong><small className="admin-row-note">{payout.accountNumberMasked}{payout.bankName ? " · " + payout.bankName : ""}</small></td>
                  <td className="admin-amount">{money(payout.amount)}</td>
                  <td><Status value={payout.status} /></td>
                  <td>{dateLabel(payout.createdAt)}</td>
                  <td><button className="admin-button admin-button--quiet admin-button--small" disabled={busy} onClick={() => void inspectPayout(payout.id)}>Review</button></td>
                </tr>
              ))}
            </tbody>
          </TableFrame>
        ) : <Empty title="The payout queue is clear." note="New maker requests will appear here when a seller asks to withdraw an available balance." />}
        <Pager page={page} pagination={pagination} onPage={setPage} />
      </section>

      {selectedPayout ? (
        <section className="admin-panel admin-detail-panel">
          <div className="admin-detail-heading">
            <div><span className="admin-overline">MAKER SETTLEMENT</span><h2>{money(selectedPayout.amount)}</h2><p>Seller · {selectedPayout.sellerId} · Requested {dateLabel(selectedPayout.createdAt)}</p></div>
            <button className="admin-button admin-button--quiet admin-button--small" onClick={() => setSelectedPayout(null)}>Close details</button>
          </div>
          <div className="admin-detail-grid">
            <div><span>Destination</span><strong>{words(selectedPayout.method)}</strong></div>
            <div><span>Account name</span><strong>{selectedPayout.accountName}</strong></div>
            <div><span>Destination account</span><strong className="admin-mono">{selectedPayout.accountNumber ?? selectedPayout.accountNumberMasked}</strong></div>
            <div><span>Bank</span><strong>{selectedPayout.bankName ?? "—"}</strong></div>
            <div><span>Request status</span><strong><Status value={selectedPayout.status} /></strong></div>
            <div><span>Transfer reference</span><strong className="admin-mono">{selectedPayout.payoutReference ?? "Not recorded"}</strong></div>
          </div>
          {selectedPayout.note ? <p className="admin-muted-copy">Maker note: {selectedPayout.note}</p> : null}
          {selectedPayout.reviewNote ? <p className="admin-inline-warning">Last review: {selectedPayout.reviewNote}</p> : null}
          {["requested", "approved"].includes(selectedPayout.status) ? (
            <div className="admin-action-box">
              <label className="admin-field"><span>Decision note</span><textarea value={actionNote} onChange={(event) => setActionNote(event.target.value)} rows={3} /></label>
              {selectedPayout.status === "approved" ? (
                <label className="admin-field"><span>Transfer reference (required)</span><input value={payoutReference} onChange={(event) => setPayoutReference(event.target.value)} placeholder="Bank / bKash / Nagad transfer ID" /></label>
              ) : null}
              <div className="admin-inline-actions">
                {selectedPayout.status === "requested" ? (
                  <>
                    <button className="admin-button admin-button--primary" disabled={busy || actionNote.trim().length < 3} onClick={() => void mutate("/api/admin/payouts/" + selectedPayout.id, "PATCH", { action: "approve", note: actionNote.trim() }, "Payout approved and funds reserved.")}>Approve request</button>
                    <button className="admin-button admin-button--danger" disabled={busy || actionNote.trim().length < 3} onClick={() => void mutate("/api/admin/payouts/" + selectedPayout.id, "PATCH", { action: "reject", note: actionNote.trim() }, "Payout rejected and reserved funds released.")}>Reject request</button>
                  </>
                ) : (
                  <button className="admin-button admin-button--primary" disabled={busy || actionNote.trim().length < 3 || payoutReference.trim().length < 3} onClick={() => void mutate("/api/admin/payouts/" + selectedPayout.id, "PATCH", { action: "mark_paid", note: actionNote.trim(), payoutReference: payoutReference.trim() }, "Payout marked paid with a transfer reference.")}>Record transfer as paid</button>
                )}
              </div>
            </div>
          ) : <p className="admin-muted-copy">This payout has reached a final state and has no further dashboard actions.</p>}
          <div className="admin-audit-list">
            <SectionTitle title="Payout history" />
            {selectedPayout.history.length > 0 ? selectedPayout.history.map((event, index) => (
              <div className="admin-audit-row" key={event.action + event.at + index}><span className="admin-audit-dot" /><div><strong>{words(event.action)}</strong><p>{event.note}</p><small>{dateTimeLabel(event.at)}{event.reference ? " · " + event.reference : ""}</small></div></div>
            )) : <p className="admin-muted-copy">No payout history is recorded yet.</p>}
          </div>
        </section>
      ) : null}
    </>
  );

  const renderInventory = () => {
    const threshold = Number(data?.lowStockThreshold ?? 5);
    return (
      <>
        <div className="admin-metrics admin-metrics--five">
          <Metric label="Listed pieces" value={(inventorySummary?.totalProducts ?? 0).toLocaleString("en-BD")} note="Across every maker storefront" mark="◇" />
          <Metric label="Available" value={(inventorySummary?.inStock ?? 0).toLocaleString("en-BD")} note="Products with stock above zero" mark="✓" />
          <Metric label="Low stock" value={(inventorySummary?.lowStock ?? 0).toLocaleString("en-BD")} note={"Between 1 and " + threshold + " units" } mark="!" />
          <Metric label="Out of stock" value={(inventorySummary?.outOfStock ?? 0).toLocaleString("en-BD")} note="Products with no units remaining" mark="—" />
          <Metric label="Units on hand" value={(inventorySummary?.totalUnits ?? 0).toLocaleString("en-BD")} note={"Listed-price value " + money(inventorySummary?.stockValue ?? 0)} mark="▦" />
        </div>
        <div className="admin-toolbar">
          <SearchBox value={searchDraft} onChange={setSearchDraft} onSubmit={submitSearch} placeholder="Search pieces, categories or makers" />
          <select className="admin-select" value={stockFilter} onChange={(event) => { setStockFilter(event.target.value); setPage(1); }}>
            <option value="all">All stock states</option><option value="in_stock">In stock</option><option value="low_stock">Low stock</option><option value="out_of_stock">Out of stock</option>
          </select>
        </div>
        <section className="admin-panel">
          <SectionTitle title="Marketplace inventory" note={"Low stock is defined as " + threshold + " units or fewer, excluding zero."} />
          {inventoryProducts.length > 0 ? (
            <TableFrame>
              <thead><tr><th>Piece</th><th>Maker</th><th>Category</th><th>Unit price</th><th>On hand</th><th>Stock state</th></tr></thead>
              <tbody>
                {inventoryProducts.map((product) => {
                  const state = product.stock === 0 ? "out_of_stock" : product.stock <= threshold ? "low_stock" : "in_stock";
                  return (
                    <tr key={product.id}>
                      <td><strong>{product.name}</strong><small className="admin-row-note">Ref. {product.id.slice(-8)}</small></td>
                      <td><strong>{product.seller?.name ?? "Maker unavailable"}</strong><small className="admin-row-note">{product.seller?.email ?? product.seller?.id ?? "—"}</small></td>
                      <td>{words(product.category)}</td>
                      <td className="admin-amount">{money(product.price)}</td>
                      <td><strong>{product.stock.toLocaleString("en-BD")}</strong></td>
                      <td><Status value={state} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </TableFrame>
          ) : <Empty title="No pieces match this view." note="Try another stock state or a different search." />}
          <Pager page={page} pagination={pagination} onPage={setPage} />
        </section>

        <section className="admin-panel">
          <SectionTitle title="Recent stock movements" note="Source: the inventory movement ledger · latest eight records" />
          {movements.length > 0 ? (
            <TableFrame>
              <thead><tr><th>Piece</th><th>Movement</th><th>Change</th><th>Stock transition</th><th>Reason</th><th>Recorded</th></tr></thead>
              <tbody>
                {movements.map((movement) => (
                  <tr key={movement.id}>
                    <td><strong>{movement.productName}</strong><small className="admin-row-note">{movement.productId.slice(-7)}</small></td>
                    <td>{words(movement.action)}</td>
                    <td className={movement.quantityChange < 0 ? "admin-negative" : "admin-positive"}>{movement.quantityChange > 0 ? "+" : ""}{movement.quantityChange}</td>
                    <td>{movement.stockBefore} <span className="admin-transition-arrow">→</span> <strong>{movement.stockAfter}</strong></td>
                    <td className="admin-reason-cell">{movement.reason}</td>
                    <td>{dateTimeLabel(movement.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </TableFrame>
          ) : <Empty title="No stock movements yet." note="The ledger will record product stock changes and order-related movements." />}
        </section>
      </>
    );
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Brand />
        <div className="admin-sidebar-rule" />
        <div className="admin-nav-caption">THE MARKETPLACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.section}
              href={item.href}
              className={"admin-nav-link" + (section === item.section ? " is-active" : "")}
              aria-current={section === item.section ? "page" : undefined}
            >
              <span className="admin-nav-mark">{item.mark}</span>
              <span>{item.label}</span>
              {section === item.section ? <i /> : null}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-note">
          <span className="admin-sidebar-orbit">✳</span>
          <p>Good things,<br /><em>made by people.</em></p>
          <small>THE KAARU PRINCIPLE</small>
        </div>
        <div className="admin-sidebar-user">
          <span className="admin-avatar">{user.name.trim().slice(0, 1).toUpperCase()}</span>
          <div><strong>{user.name}</strong><small>Administrator</small></div>
          <Link href="/" aria-label="Back to storefront" title="Back to storefront">↗</Link>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb"><span>KAARU</span><i>/</i><strong>{words(section)}</strong></div>
          <div className="admin-topbar-right">
            <span className="admin-live-indicator"><i /> Live workspace</span>
            <Link href="/" className="admin-store-link">View storefront <span aria-hidden="true">↗</span></Link>
            <button className="admin-button admin-button--quiet" type="button" onClick={() => void handleSignOut()} disabled={isSigningOut}>
              {isSigningOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </header>

        <main className="admin-content">
          <div className="admin-page-heading">
            <div><span className="admin-overline">{meta.eyebrow}</span><h1>{meta.title}</h1><p>{meta.description}</p></div>
            <div className="admin-heading-side"><span className="admin-date-stamp">KAARU · EST. 2026</span><button type="button" className="admin-refresh" onClick={refresh} disabled={loading || busy}>↻ <span>Refresh</span></button></div>
          </div>

          {notice ? <div className="admin-notice" role="status"><span>✓</span>{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice">×</button></div> : null}
          {pageError ? <div className="admin-error" role="alert"><span>!</span><p>{pageError}</p><button type="button" onClick={() => setPageError("")} aria-label="Dismiss error">×</button></div> : null}
          {loading ? (
            <div className="admin-loading"><span className="admin-loader-mark">✳</span><p>Gathering the latest marketplace records…</p></div>
          ) : (
            <div className="admin-page-body">
              {section === "overview" ? renderOverview() : null}
              {section === "users" ? renderUsers() : null}
              {section === "payments" ? renderPayments() : null}
              {section === "refunds" ? renderRefunds() : null}
              {section === "payouts" ? renderPayouts() : null}
              {section === "inventory" ? renderInventory() : null}
            </div>
          )}

          <footer className="admin-footer"><span>KAARU / MARKETPLACE OFFICE</span><span>Care in every decision.</span><span>PRIVATE · ADMIN ACCESS</span></footer>
        </main>
      </div>
    </div>
  );
}
