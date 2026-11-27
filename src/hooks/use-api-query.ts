"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiRequestError } from "@/lib/api";

type Settled<T> = { key: string; status: "success"; data: T } | { key: string; status: "error"; error: string };

export type QueryResult<T> =
  | { status: "idle" | "loading"; data: undefined; error: undefined }
  | { status: "success"; data: T; error: undefined }
  | { status: "error"; data: undefined; error: string };

/**
 * Small data-fetching hook for client components.
 *
 * - `key` identifies the request; when it changes the data is fetched again.
 *   Pass `null` to skip fetching (for example while logged out).
 * - "loading" is derived (the stored result belongs to an older key), so the
 *   effect never has to set state synchronously.
 * - Requests are cancelled with AbortController when the key changes or the
 *   component unmounts, so stale responses can never overwrite newer ones.
 */
export function useApiQuery<T>(key: string | null, fetcher: (signal: AbortSignal) => Promise<T>) {
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const [attempt, setAttempt] = useState(0);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const requestKey = key === null ? null : `${key}#${attempt}`;

  useEffect(() => {
    if (requestKey === null) return;
    const controller = new AbortController();
    fetcherRef
      .current(controller.signal)
      .then((data) => setSettled({ key: requestKey, status: "success", data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error as Error)?.name === "AbortError") return;
        const message = error instanceof ApiRequestError ? error.message : "Something went wrong while loading data.";
        setSettled({ key: requestKey, status: "error", error: message });
      });
    return () => controller.abort();
  }, [requestKey]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  /** Update the loaded data locally (e.g. after deleting an item) without refetching. */
  const setData = useCallback((update: (current: T) => T) => {
    setSettled((s) => (s && s.status === "success" ? { ...s, data: update(s.data) } : s));
  }, []);

  let result: QueryResult<T>;
  if (requestKey === null) result = { status: "idle", data: undefined, error: undefined };
  else if (!settled || settled.key !== requestKey) result = { status: "loading", data: undefined, error: undefined };
  else if (settled.status === "success") result = { status: "success", data: settled.data, error: undefined };
  else result = { status: "error", data: undefined, error: settled.error };

  return { ...result, reload, setData };
}
