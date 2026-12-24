import type { CustomerOrder } from "@/lib/orders-api";

function normalizeApiRoot(value: string): string {
  let root = value;
  while (root.endsWith("/")) root = root.slice(0, -1);
  return root;
}

const API_ROOT = normalizeApiRoot(
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000",
);

export class ShoppingApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ShoppingApiError";
    this.status = status;
  }
}

export interface CartProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  availability: "available" | "insufficient_stock" | "unavailable";
  product: CartProduct | null;
}

export interface CustomerCart {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  currency: "BDT";
  revision: number;
}

export interface StorefrontProfile {
  id: string;
  sellerId: string;
  storeName: string;
  slug: string;
  description: string;
  logoUrl?: string;
  bannerUrl?: string;
  location?: string;
  contactPhone?: string;
  shippingPolicy?: string;
  returnPolicy?: string;
  links: {
    website?: string;
    facebook?: string;
    instagram?: string;
  };
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PublicStorefrontProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  ratingAverage: number;
  ratingCount: number;
}

export interface PublicStorefront {
  seller: {
    id: string;
    displayName: string;
  };
  storefront: StorefrontProfile;
  products: PublicStorefrontProduct[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<{ data: T; message?: string }> {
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
    throw new ShoppingApiError(
      "We couldn't reach Kaaru. Check your connection and try again.",
      0,
    );
  }

  let result: ApiEnvelope<T>;
  try {
    result = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ShoppingApiError(
      "The store returned an unexpected response. Please try again.",
      response.status,
    );
  }

  if (!response.ok || result.success !== true || result.data === undefined) {
    throw new ShoppingApiError(
      typeof result.message === "string"
        ? result.message
        : "We couldn't complete that request. Please try again.",
      response.status,
    );
  }

  return { data: result.data, message: result.message };
}

export async function getCustomerCart(
  signal?: AbortSignal,
): Promise<CustomerCart> {
  const result = await request<{ cart: CustomerCart }>("/api/cart", {
    method: "GET",
    signal,
  });
  return result.data.cart;
}

export async function updateCustomerCartItem(
  productId: string,
  quantity: number,
): Promise<CustomerCart> {
  const result = await request<{ cart: CustomerCart }>(
    "/api/cart/items/" + encodeURIComponent(productId),
    {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    },
  );
  return result.data.cart;
}

export async function removeCustomerCartItem(
  productId: string,
): Promise<CustomerCart> {
  const result = await request<{ cart: CustomerCart }>(
    "/api/cart/items/" + encodeURIComponent(productId),
    { method: "DELETE" },
  );
  return result.data.cart;
}

export async function clearCustomerCart(): Promise<CustomerCart> {
  const result = await request<{ cart: CustomerCart }>("/api/cart", {
    method: "DELETE",
  });
  return result.data.cart;
}

export async function checkoutCustomerCart(input: {
  address: string;
  phone: string;
}): Promise<CustomerOrder> {
  const result = await request<{ order: CustomerOrder }>("/api/cart/checkout", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return result.data.order;
}

export async function getPublicSellerStorefront(
  slug: string,
  options: {
    page?: number;
    limit?: number;
    sort?: "newest" | "price_asc" | "price_desc";
    signal?: AbortSignal;
  } = {},
): Promise<PublicStorefront> {
  const params = new URLSearchParams({
    page: String(options.page ?? 1),
    limit: String(options.limit ?? 12),
    sort: options.sort ?? "newest",
  });

  const result = await request<PublicStorefront>(
    "/api/sellers/" + encodeURIComponent(slug) + "?" + params.toString(),
    { method: "GET", signal: options.signal },
  );

  return result.data;
}
