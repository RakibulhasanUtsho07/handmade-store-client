const API_ROOT = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export type ProductSort = "newest" | "price_asc" | "price_desc";

export interface StoreProduct {
  id: string;
  sellerId: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  ratingAverage: number;
  ratingCount: number;
}

export interface ProductPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductListResult {
  products: StoreProduct[];
  pagination: ProductPagination;
}

interface ProductApiEnvelope {
  success?: boolean;
  message?: string;
  data?: ProductListResult;
}

export interface ProductListQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
}

export async function listPublicProducts(
  query: ProductListQuery = {},
  signal?: AbortSignal,
): Promise<ProductListResult> {
  const params = new URLSearchParams();

  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? 8));
  params.set("sort", query.sort ?? "newest");

  if (query.search?.trim()) {
    params.set("search", query.search.trim());
  }

  if (query.category?.trim()) {
    params.set("category", query.category.trim().toLowerCase());
  }

  if (query.minPrice !== undefined) {
    params.set("minPrice", query.minPrice.toFixed(2));
  }

  if (query.maxPrice !== undefined) {
    params.set("maxPrice", query.maxPrice.toFixed(2));
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_ROOT}/api/products?${params.toString()}`,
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

    throw new Error(
      "The collection is unavailable right now. Please check your connection and try again.",
    );
  }

  let result: ProductApiEnvelope;

  try {
    result = (await response.json()) as ProductApiEnvelope;
  } catch {
    throw new Error(
      "The collection returned an unexpected response. Please try again.",
    );
  }

  if (
    !response.ok ||
    result.success !== true ||
    !result.data ||
    !Array.isArray(result.data.products) ||
    !result.data.pagination
  ) {
    throw new Error(
      typeof result.message === "string"
        ? result.message
        : "We couldn't load the collection. Please try again.",
    );
  }

  return result.data;
}
