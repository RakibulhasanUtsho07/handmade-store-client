import type { StoreProduct } from "./products-api";

const API_ROOT = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export class StorefrontApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "StorefrontApiError";
    this.status = status;
  }
}

interface ProductEnvelope {
  success?: boolean;
  message?: string;
  data?: {
    product?: StoreProduct;
  };
}

interface ReviewsEnvelope {
  success?: boolean;
  message?: string;
  data?: ProductReviewsResult;
}

interface CartEnvelope {
  success?: boolean;
  message?: string;
  data?: {
    cart?: {
      itemCount: number;
      subtotal: number;
      currency: "BDT";
    };
  };
}

export interface ProductReview {
  id: string;
  productId: string;
  rating: number;
  comment: string;
  customer: {
    id: string;
    name: string;
  };
  verifiedPurchase: true;
  createdAt: string;
  updatedAt: string;
}

export interface ProductReviewsResult {
  reviews: ProductReview[];
  ratingSummary: {
    average: number;
    count: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new StorefrontApiError(
      "The store returned an unexpected response. Please try again.",
      response.status,
    );
  }
}

export async function getPublicProduct(
  productId: string,
  signal?: AbortSignal,
): Promise<StoreProduct> {
  if (!/^[a-fA-F0-9]{24}$/.test(productId)) {
    throw new StorefrontApiError("This product link is not valid.", 400);
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_ROOT}/api/products/${encodeURIComponent(productId)}`,
      {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal,
      },
    );
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    throw new StorefrontApiError(
      "We couldn't reach the store. Check your connection and try again.",
      0,
    );
  }

  const result = await readJson<ProductEnvelope>(response);

  if (!response.ok || result.success !== true || !result.data?.product) {
    throw new StorefrontApiError(
      result.message || "This piece could not be found.",
      response.status,
    );
  }

  return result.data.product;
}

export async function getProductReviews(
  productId: string,
  options: {
    page?: number;
    limit?: number;
    signal?: AbortSignal;
  } = {},
): Promise<ProductReviewsResult> {
  const params = new URLSearchParams({
    page: String(options.page ?? 1),
    limit: String(options.limit ?? 3),
    sort: "newest",
  });

  let response: Response;

  try {
    response = await fetch(
      `${API_ROOT}/api/products/${encodeURIComponent(productId)}/reviews?${params.toString()}`,
      {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: options.signal,
      },
    );
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    throw new StorefrontApiError(
      "Customer reviews are unavailable right now.",
      0,
    );
  }

  const result = await readJson<ReviewsEnvelope>(response);

  if (
    !response.ok ||
    result.success !== true ||
    !result.data ||
    !Array.isArray(result.data.reviews) ||
    !result.data.ratingSummary ||
    !result.data.pagination
  ) {
    throw new StorefrontApiError(
      result.message || "Customer reviews could not be loaded.",
      response.status,
    );
  }

  return result.data;
}

export async function addProductToCart(
  productId: string,
  quantity: number,
): Promise<string> {
  let response: Response;

  try {
    response = await fetch(`${API_ROOT}/api/cart/items`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ productId, quantity }),
    });
  } catch {
    throw new StorefrontApiError(
      "We couldn't reach your cart. Please try again.",
      0,
    );
  }

  const result = await readJson<CartEnvelope>(response);

  if (!response.ok || result.success !== true || !result.data?.cart) {
    throw new StorefrontApiError(
      result.message || "This piece could not be added to your bag.",
      response.status,
    );
  }

  return result.message || "Added to your bag.";
}
