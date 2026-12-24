import type { OrderStatus } from "@/lib/orders-types";

function normalizeApiRoot(value: string): string {
  let root = value;
  while (root.endsWith("/")) root = root.slice(0, -1);
  return root;
}

const API_ROOT = normalizeApiRoot(
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000",
);

export interface CustomerOrder {
  id: string;
  customerId: string;
  sellerId: string;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  total: number;
  address: string;
  phone: string;
  status: OrderStatus;
  statusHistory: Array<{
    status: OrderStatus;
    actorId?: string;
    note?: string;
    at: string;
  }>;
  expiresAt: string;
  payment: {
    transactionId: string;
    status: "pending" | "paid" | "failed" | "refund_due" | "under_review" | "refunded";
    amount: number;
    currency: "BDT";
  };
}

export type CustomerShipmentStatus =
  | "processing"
  | "shipped"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "delivery_failed";

export interface CustomerShipment {
  id: string;
  orderId: string;
  customerId: string;
  sellerId: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string;
  estimatedDeliveryAt?: string;
  status: CustomerShipmentStatus;
  history: Array<{
    status: CustomerShipmentStatus;
    note: string;
    location?: string;
    actorId: string;
    at: string;
  }>;
  deliveredAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CustomerOrdersResult {
  orders: CustomerOrder[];
  pagination: OrderPagination;
}

export class OrdersApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "OrdersApiError";
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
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
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "We couldn't reach Kaaru. Check your connection and try again.",
    );
  }

  let result: ApiEnvelope<T>;

  try {
    result = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new OrdersApiError(
      response.status,
      "The server returned an unexpected response. Please try again.",
    );
  }

  if (!response.ok || result.success !== true || result.data === undefined) {
    throw new OrdersApiError(
      response.status,
      typeof result.message === "string"
        ? result.message
        : "We couldn't complete that request. Please try again.",
    );
  }

  return result.data;
}

export async function listCustomerOrders(
  input: {
    page?: number;
    limit?: number;
    status?: OrderStatus;
  } = {},
  signal?: AbortSignal,
): Promise<CustomerOrdersResult> {
  const params = new URLSearchParams();
  params.set("page", String(input.page ?? 1));
  params.set("limit", String(input.limit ?? 12));

  if (input.status) {
    params.set("status", input.status);
  }

  return request<CustomerOrdersResult>(
    "/api/orders?" + params.toString(),
    { method: "GET", signal },
  );
}

export async function getCustomerOrder(
  orderId: string,
  signal?: AbortSignal,
): Promise<CustomerOrder> {
  const data = await request<{ order: CustomerOrder }>(
    "/api/orders/" + encodeURIComponent(orderId),
    { method: "GET", signal },
  );
  return data.order;
}

export async function getCustomerShipment(
  orderId: string,
  signal?: AbortSignal,
): Promise<CustomerShipment> {
  const data = await request<{ shipment: CustomerShipment }>(
    "/api/shipments/orders/" + encodeURIComponent(orderId),
    { method: "GET", signal },
  );
  return data.shipment;
}

export async function cancelCustomerOrder(
  orderId: string,
): Promise<CustomerOrder> {
  const data = await request<{ order: CustomerOrder }>(
    "/api/orders/" + encodeURIComponent(orderId) + "/status",
    {
      method: "PATCH",
      body: JSON.stringify({ status: "cancelled" }),
    },
  );
  return data.order;
}

export async function createCustomerPaymentSession(
  orderId: string,
): Promise<{ orderId: string; transactionId: string; gatewayPageUrl: string; expiresAt: string }> {
  const data = await request<{
    payment: {
      orderId: string;
      transactionId: string;
      gatewayPageUrl: string;
      expiresAt: string;
    };
  }>(
    "/api/payments/orders/" + encodeURIComponent(orderId) + "/session",
    {
      method: "POST",
      body: JSON.stringify({}),
    },
  );
  return data.payment;
}
