import "server-only";
import { cache } from "react";
import type { KindredEvent, PublicStats } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

export type Result<T> = { ok: true; data: T } | { ok: false; status: number; message: string };

/**
 * Fetches public data from the Express API on the server (used by Server
 * Components for the home page and event details). Never cached, so pages
 * always show the latest database content.
 */
async function getJson<T>(path: string): Promise<Result<T>> {
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store", headers: { Accept: "application/json" } });
    const json = (await res.json().catch(() => null)) as { success?: boolean; data?: T; error?: { message?: string } } | null;
    if (!res.ok || !json?.success) {
      return { ok: false, status: res.status, message: json?.error?.message ?? `Request failed (${res.status})` };
    }
    return { ok: true, data: json.data as T };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "The Kindred server could not be reached. Make sure the backend is running.",
    };
  }
}

export const serverApi = {
  recentEvents: () => getJson<KindredEvent[]>("/api/events/recent?limit=6"),
  stats: () => getJson<PublicStats>("/api/stats"),
  // cache() shares one request between generateMetadata and the page render.
  event: cache((id: string) => getJson<KindredEvent>(`/api/events/${encodeURIComponent(id)}`)),
};
