const API_ROOT = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export type AccountRole = "customer" | "seller" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
}

export class AuthApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

async function post<T>(
  path: string,
  payload: object
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(API_ROOT + path, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "We couldn't reach the store. Check your connection and try again."
    );
  }

  let result: ApiEnvelope<T>;

  try {
    result = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new Error(
      "The server returned an unexpected response. Please try again."
    );
  }

  if (!response.ok || result.success !== true || !result.data) {
    throw new Error(
      typeof result.message === "string"
        ? result.message
        : "Something went wrong. Please try again."
    );
  }

  return result.data;
}

export async function registerCustomer(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const data = await post<{ user: AuthUser }>("/api/auth/register", input);
  return data.user;
}

export async function loginCustomer(input: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const data = await post<{ user: AuthUser }>("/api/auth/login", input);
  return data.user;
}

export async function logoutCurrentUser(): Promise<void> {
  let response: Response;
  try {
    response = await fetch(API_ROOT + "/api/auth/logout", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new AuthApiError(0, "The authentication service is unavailable. Please try again.");
  }
  if (response.status === 401) return;

  let result: ApiEnvelope<unknown>;
  try {
    result = (await response.json()) as ApiEnvelope<unknown>;
  } catch {
    throw new AuthApiError(response.status, "The authentication service returned an unexpected response.");
  }
  if (!response.ok || result.success !== true) {
    throw new AuthApiError(
      response.status,
      typeof result.message === "string" ? result.message : "We could not sign you out. Please try again.",
    );
  }
}

export async function getCurrentUser(): Promise<AuthUser> {
  let response: Response;

  try {
    response = await fetch(API_ROOT + "/api/auth/me", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new AuthApiError(0, "The authentication service is unavailable.");
  }

  let result: ApiEnvelope<{ user: AuthUser }>;

  try {
    result = (await response.json()) as ApiEnvelope<{ user: AuthUser }>;
  } catch {
    throw new AuthApiError(response.status, "The authentication service returned an unexpected response.");
  }

  if (!response.ok || result.success !== true || !result.data?.user) {
    throw new AuthApiError(response.status, result.message || "Your session has expired.");
  }

  return result.data.user;
}
