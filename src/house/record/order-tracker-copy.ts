import { useEffect, useRef, useState } from "react";

/** Only announce a copy once the clipboard accepts it. Ignore a late
 * result after the carrier changes or another copy has been requested. */
export function useTrackingCopy(value: string) {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");
  const request = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => {
    request.current++;
    window.clearTimeout(timer.current);
  }, []);

  async function copy() {
    const id = ++request.current;
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      if (id !== request.current) return;
      setResult("copied");
    } catch {
      if (id !== request.current) return;
      setResult("failed");
    }
    timer.current = window.setTimeout(() => setResult("idle"), 1500);
  }
  return { copy, result };
}
