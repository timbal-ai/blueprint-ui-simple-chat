import { useCallback, useEffect, useState } from "react";

import { apiRequest } from "@/lib/api/request";
import type { BlockError } from "@/blocks/state";

interface QueryState<T> {
  /** The path this state belongs to, so a stale answer is never shown for a new path. */
  path: string | null;
  data: T | undefined;
  error: Error | null;
}

export interface ApiQuery<T> {
  data: T | undefined;
  /** True until the first answer for the current path. */
  isLoading: boolean;
  error: Error | null;
  /** The error in the shape every block's `error` prop takes, with retry wired. */
  blockError: BlockError | null;
  /** Fetch again, keeping what is on screen until the new answer lands. */
  refresh: () => void;
}

/**
 * Read from the backend: `const invoices = useApiQuery<Invoice[]>("/api/invoices")`.
 * Pass `null` to wait (an id that is not known yet). The request is aborted
 * when the path changes or the component unmounts, and an error stays an
 * error: pass `blockError` to the block that would have shown the data.
 */
export function useApiQuery<T>(path: string | null): ApiQuery<T> {
  const [state, setState] = useState<QueryState<T>>({ path: null, data: undefined, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (path === null) return;
    const controller = new AbortController();
    apiRequest<T>(path, { signal: controller.signal })
      .then((data) => setState({ path, data, error: null }))
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        const error = reason instanceof Error ? reason : new Error(String(reason));
        console.error(`[api] GET ${path} failed`, error);
        setState((previous) => ({ path, data: previous.path === path ? previous.data : undefined, error }));
      });
    return () => controller.abort();
  }, [path, attempt]);

  const refresh = useCallback(() => setAttempt((count) => count + 1), []);
  const current = state.path === path;
  const error = current ? state.error : null;

  return {
    data: current ? state.data : undefined,
    isLoading: path !== null && !current,
    error,
    blockError: error ? { message: error.message, onRetry: refresh } : null,
    refresh,
  };
}
