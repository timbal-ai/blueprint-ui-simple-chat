import { useEffect, useState } from "react";

/** Elapsed time belongs to the run, not to its current token or open state. */
export function useElapsed(active: boolean, tick = 1000) {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (!active) return;
    const start = performance.now();
    const timer = window.setInterval(() => setMs(performance.now() - start), tick);
    return () => window.clearInterval(timer);
  }, [active, tick]);
  return ms;
}
