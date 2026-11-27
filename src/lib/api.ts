"use client";

import { authClient } from "./auth-client";
import type {
  EventInput,
  JoinedEvent,
  KindredEvent,
  Pagination,
  Participation,
  Profile,
} from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

/** Error thrown for any failed API call. `fields` holds per-field validation messages. */
export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

/* ------------------------------------------------------------------------ */
/* JWT handling                                                             */
/* ------------------------------------------------------------------------ */

let cachedToken: { token: string; expiresAt: number } | null = null;
let pendingToken: Promise<string | null> | null = null;

function readExpiry(token: string): number {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: number };
    return (payload.exp ?? 0) * 1000;
  } catch {
    return 0;
  }
}

/**
 * Returns a JWT for the Express API, obtained from Better Auth with the
 * documented client method authClient.token(). Tokens are reused until one
 * minute before they expire, then a fresh one is requested.
 */
export async function getAccessToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt - 60_000 > Date.now()) {
    return cachedToken.token;
  }
  pendingToken ??= authClient
    .token()
    .then(({ data }) => {
      if (!data?.token) {
        cachedToken = null;
        return null;
      }
      cachedToken = { token: data.token, expiresAt: readExpiry(data.token) };
      return data.token;
    })
    .catch(() => null)
    .finally(() => {
      pendingToken = null;
    });
  return pendingToken;
}

/** Forget the cached token (on logout, login, or after the profile changes). */
export function clearAccessToken() {
  cachedToken = null;
}

/* ------------------------------------------------------------------------ */
/* Request helper                                                           */
/* ------------------------------------------------------------------------ */

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
}

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: Pagination;
  error?: { code: string; message: string; details?: Record<string, string> };
}

async function request<T>(path: string, options: RequestOptions = {}, retried = false): Promise<ApiEnvelope<T>> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  if (options.auth) {
    const token = await getAccessToken(retried);
    if (!token) throw new ApiRequestError("Please log in to continue.", 401, "UNAUTHORIZED");
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
      cache: "no-store",
    });
  } catch (error) {
    if ((error as Error)?.name === "AbortError") throw error;
    throw new ApiRequestError(
      "Cannot reach the Kindred server. Please make sure the backend is running and try again.",
      0,
      "NETWORK_ERROR",
    );
  }

  const json = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  // A token can expire between two requests: fetch a fresh one and retry once.
  if (response.status === 401 && options.auth && !retried) {
    clearAccessToken();
    return request<T>(path, options, true);
  }

  if (!response.ok || !json?.success) {
    throw new ApiRequestError(
      json?.error?.message ?? `Request failed (${response.status}). Please try again.`,
      response.status,
      json?.error?.code ?? "REQUEST_FAILED",
      json?.error?.details ?? {},
    );
  }
  return json;
}

/* ------------------------------------------------------------------------ */
/* Endpoints                                                                */
/* ------------------------------------------------------------------------ */

export interface EventQuery {
  search?: string;
  category?: string;
  location?: string;
  page?: number;
  limit?: number;
}

export const api = {
  listEvents(query: EventQuery, signal?: AbortSignal) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "" && value !== "all") params.set(key, String(value));
    }
    return request<KindredEvent[]>(`/api/events?${params.toString()}`, { signal });
  },
  createEvent(input: EventInput) {
    return request<KindredEvent>("/api/events", { method: "POST", body: input, auth: true });
  },
  myEvents(signal?: AbortSignal) {
    return request<KindredEvent[]>("/api/events/mine", { auth: true, signal });
  },
  updateEvent(id: string, input: Partial<EventInput>) {
    return request<KindredEvent>(`/api/events/${id}`, { method: "PATCH", body: input, auth: true });
  },
  deleteEvent(id: string) {
    return request<{ id: string }>(`/api/events/${id}`, { method: "DELETE", auth: true });
  },
  joinEvent(id: string) {
    return request<{ eventId: string; joined: boolean; participantCount: number }>(`/api/events/${id}/join`, {
      method: "POST",
      auth: true,
    });
  },
  participation(id: string, signal?: AbortSignal) {
    return request<Participation>(`/api/events/${id}/participation`, { auth: true, signal });
  },
  joinedEvents(signal?: AbortSignal) {
    return request<JoinedEvent[]>("/api/joined-events", { auth: true, signal });
  },
  getProfile(signal?: AbortSignal) {
    return request<Profile>("/api/users/me", { auth: true, signal });
  },
  updateProfile(input: { name: string; image: string }) {
    return request<{ id: string; name: string; email: string; image: string | null }>("/api/users/me", {
      method: "PATCH",
      body: input,
      auth: true,
    });
  },
};
