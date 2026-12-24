const API_ROOT = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000").replace(/\/+$/, "");

export class SellerApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "SellerApiError";
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export async function sellerRequest<T>(
  path: string,
  init: RequestInit = {}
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
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new Error("Kaaru could not reach the store service. Check your connection and try again.");
  }

  let envelope: ApiEnvelope<T>;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new SellerApiError(response.status, "The server returned an unreadable response.");
  }

  if (!response.ok || envelope.success !== true || envelope.data === undefined) {
    throw new SellerApiError(
      response.status,
      typeof envelope.message === "string" ? envelope.message : "The request could not be completed."
    );
  }

  return envelope.data;
}
