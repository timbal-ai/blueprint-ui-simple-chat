import { useEffect } from "react";

import { useMediaQuery } from "@/lib/use-media-query";

/**
 * Hands `draw` the call's level once per animation frame, 0 to 1 and eased,
 * so what follows it breathes instead of flickering. Outside React: `draw`
 * writes a style. It is handed one 0 and no frame more while the call is not
 * `active` or the person asked for less motion. Keep `draw` stable.
 */
export function useVoiceLevel(level: () => number, active: boolean, draw: (value: number) => void) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  useEffect(() => {
    if (!active || reduceMotion) return draw(0);
    let frame = 0;
    let smooth = 0;
    const tick = () => {
      smooth += (Math.min(level() * 2.2, 1) - smooth) * 0.35;
      draw(smooth);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [level, active, reduceMotion, draw]);
}
