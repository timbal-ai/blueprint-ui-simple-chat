import { createContext, useContext, useEffect, useRef } from "react";

/** One frame of the live stream: its `type` says which reads it touches (`config.live.touches`). */
export interface LiveMessage {
  type: string;
  [key: string]: unknown;
}

export type LiveListener = (message: LiveMessage) => void;

export interface LiveValue {
  /** The stream is open. False while it reconnects, and always without a stream. */
  connected: boolean;
  subscribe: (listener: LiveListener) => () => void;
}

export const LiveContext = createContext<LiveValue>({ connected: false, subscribe: () => () => {} });

/** The app's one live stream: whether it is open. */
export function useLive() {
  return useContext(LiveContext);
}

/**
 * Hear every frame of the live stream while the component is mounted. Reads
 * already follow the stream on their own (`config.live.touches`); this is for
 * what a screen animates itself (a ticker, a map).
 */
export function useLiveMessages(listener: LiveListener) {
  const { subscribe } = useLive();
  const latest = useRef(listener);
  useEffect(() => {
    latest.current = listener;
  });
  useEffect(() => subscribe((message) => latest.current(message)), [subscribe]);
}
