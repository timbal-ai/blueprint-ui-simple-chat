import { useEffect, useMemo, useRef, useState } from "react";

import { observations, type OperationsSnapshot } from "./operations-map-model";

/** A null cursor follows incoming observations. Playback never changes the host's clock. */
export function useOperationsClock(snapshot: OperationsSnapshot, history: readonly OperationsSnapshot[]) {
  const frames = useMemo(() => observations(snapshot, history), [snapshot, history]);
  const start = frames[0]?.at ?? 0;
  const end = frames.at(-1)?.at ?? 0;
  const [cursor, setCursor] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(60);
  const now = cursor === null ? end : Math.max(start, Math.min(cursor, end));
  const timeline = end > start;
  const latest = cursor === null || !timeline;
  const index = frames.findIndex((frame) => frame.at > now);
  const current = frames[index === -1 ? frames.length - 1 : index - 1];
  const next = frames[index];
  const fraction = next ? (now - current.at) / (next.at - current.at) : 0;

  function seek(time: number | null) {
    setPlaying(false);
    setCursor(time === null || time >= end ? null : Math.max(start, time));
  }
  function toggle() {
    if (!playing && now === end) setCursor(start);
    setPlaying(!playing);
  }

  const bounds = useRef({ now, end });
  useEffect(() => { bounds.current = { now, end }; }, [now, end]);
  useEffect(() => {
    if (!playing || !timeline) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const stamp = performance.now();
      const target = Math.floor(bounds.current.now + (stamp - previous) * speed);
      if (target >= bounds.current.end) {
        setCursor(null);
        setPlaying(false);
      } else setCursor(target);
      previous = stamp;
    }, 80);
    return () => window.clearInterval(timer);
  }, [playing, timeline, speed]);
  return { observation: current, next, fraction, start, end, now, latest, playing, speed, timeline, setSpeed, toggle, seek };
}
