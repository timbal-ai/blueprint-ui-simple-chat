import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { config } from "@/app/config";
import { LiveContext, type LiveListener, type LiveMessage } from "@/house/live/live-state";
import { isApiPath } from "@/lib/api/request";
import { invalidateApi } from "@/lib/api/use-api-query";

const RETRY_MS = 3000;
/** Frames arrive in bursts (a record moving through four steps): the reads they touch are fetched once per burst. */
const SETTLE_MS = 400;

/**
 * One stream for the whole app (`config.live.path`, server-sent events). A
 * frame tells the reads its type touches to fetch again, so a change made on
 * one screen, or by someone else, lands on every open one. Without a stream in
 * the config it does nothing.
 */
export function LiveProvider({ children }: { children: ReactNode }) {
  const listeners = useRef(new Set<LiveListener>());
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const live = config.live;
    if (!live) return;
    // The stream carries the session's cookies: only to this origin's `/api/`, as every other read.
    if (!isApiPath(live.path)) {
      console.error(`[live] ${live.path} is not an /api/ path on this origin: the stream is not opened.`);
      return;
    }
    let source: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let pending: ReturnType<typeof setTimeout> | undefined;
    let closed = false;
    const dirty = new Set<string>();

    const flush = () => {
      pending = undefined;
      invalidateApi(...dirty);
      dirty.clear();
    };

    const open = () => {
      if (closed) return;
      source = new EventSource(live.path, { withCredentials: true });
      source.onopen = () => setConnected(true);
      source.onerror = () => {
        setConnected(false);
        source?.close();
        retry = setTimeout(open, RETRY_MS);
      };
      source.onmessage = (frame) => {
        let message: LiveMessage;
        try {
          message = JSON.parse(frame.data as string) as LiveMessage;
        } catch {
          return;
        }
        if (typeof message !== "object" || message === null || typeof message.type !== "string") return;
        const touched = Object.hasOwn(live.touches, message.type) ? live.touches[message.type] : [];
        if (touched.length) {
          touched.forEach((prefix) => dirty.add(prefix));
          pending ??= setTimeout(flush, SETTLE_MS);
        }
        listeners.current.forEach((listener) => listener(message));
      };
    };

    open();
    return () => {
      closed = true;
      clearTimeout(retry);
      clearTimeout(pending);
      source?.close();
    };
  }, []);

  const subscribe = useCallback((listener: LiveListener) => {
    listeners.current.add(listener);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  const value = useMemo(() => ({ connected, subscribe }), [connected, subscribe]);
  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}
