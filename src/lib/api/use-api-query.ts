import { useCallback, useEffect, useSyncExternalStore } from "react";

import { apiRequest } from "@/lib/api/request";

export interface ApiQuery<T> {
  data: T | undefined;
  /** True until the first answer for the current path. */
  isLoading: boolean;
  /** Why the last read failed. Show it with a way to call `refresh`. */
  error: Error | null;
  /** Fetch again, keeping what is on screen until the new answer lands. */
  refresh: () => void;
}

/**
 * One cache for every read, keyed by path. Two screens that read the same
 * path share one request and one answer, and a change made anywhere (an
 * approval, a write, a frame of a live stream) reaches every open screen
 * through `invalidateApi`. In stand-in mode the same reads are answered in the
 * browser (`src/house/stand-in`), so a screen's code is the same in both.
 */
interface Entry {
  data?: unknown;
  error: Error | null;
  /** When the last answer landed. */
  at: number;
  inflight?: Promise<void>;
}

const entries = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();
/** An answer older than this is fetched again when a screen mounts on it. */
const STALE_MS = 20_000;

function notify(path: string) {
  listeners.get(path)?.forEach((listener) => listener());
}

function load(path: string): Promise<void> {
  const current = entries.get(path);
  if (current?.inflight) return current.inflight;
  const inflight = apiRequest<unknown>(path)
    .then((data) => {
      entries.set(path, { data, error: null, at: Date.now() });
    })
    .catch((reason: unknown) => {
      const error = reason instanceof Error ? reason : new Error(String(reason));
      console.error(`[api] GET ${path} failed`, error);
      // What was on screen stays there: a failed refresh does not blank the page.
      entries.set(path, { data: entries.get(path)?.data, error, at: Date.now() });
    })
    .finally(() => notify(path));
  entries.set(path, { ...(current ?? { error: null, at: 0 }), inflight });
  if (!current) notify(path);
  return inflight;
}

/**
 * Read from the backend: `const invoices = useApiQuery<Invoice[]>("/api/invoices")`.
 * Pass `null` to wait (an id that is not known yet). An error stays an error:
 * show it where the data would have been, with `refresh` as its retry;
 * `PageState` (`@/house/layout/page-state`) draws all three states.
 *
 * `every` reads it again each so many ms while the tab is in front, for what
 * goes on while it is watched (a call, a job) and has no stream of its own
 * (`config.live`). It stops when it is over: `{ every: (call) => call?.live ? 3000 : undefined }`.
 */
export function useApiQuery<T>(path: string | null, { every }: { every?: number | ((data: T | undefined) => number | undefined) } = {}): ApiQuery<T> {
  const subscribe = useCallback(
    (listener: () => void) => {
      if (path === null) return () => {};
      let set = listeners.get(path);
      if (!set) listeners.set(path, (set = new Set()));
      set.add(listener);
      return () => {
        set.delete(listener);
      };
    },
    [path],
  );
  // Rendered with no browser (a test), nothing has been read yet.
  const entry = useSyncExternalStore(subscribe, () => (path === null ? undefined : entries.get(path)), () => undefined);

  useEffect(() => {
    if (path === null) return;
    const current = entries.get(path);
    if (!current || (!current.inflight && Date.now() - current.at > STALE_MS)) void load(path);
  }, [path]);

  const refresh = useCallback(() => {
    if (path !== null) void load(path);
  }, [path]);

  const wait = typeof every === "function" ? every(entry?.data as T | undefined) : every;
  useEffect(() => {
    if (!wait) return;
    const timer = setInterval(() => document.hidden || refresh(), wait);
    return () => clearInterval(timer);
  }, [wait, refresh]);

  return {
    data: entry?.data as T | undefined,
    isLoading: path !== null && entry?.data === undefined && !entry?.error,
    error: entry?.error ?? null,
    refresh,
  };
}

/** Forgets every answer read so far, as signing out does: nothing of the last person stays in memory for the next. */
export function clearApiCache() {
  entries.clear();
  for (const path of listeners.keys()) notify(path);
}

/**
 * Fetch again every read on screen whose path starts with one of `prefixes`
 * (`invalidateApi("/api/invoices", "/api/review")`): call it after a write.
 */
export function invalidateApi(...prefixes: string[]) {
  for (const [path, entry] of entries) {
    if (!prefixes.some((prefix) => path.startsWith(prefix))) continue;
    // A read nobody is looking at is not fetched now: it is marked stale, so the next screen that mounts on it fetches.
    if (listeners.get(path)?.size) void load(path);
    else entries.set(path, { ...entry, at: 0 });
  }
}
