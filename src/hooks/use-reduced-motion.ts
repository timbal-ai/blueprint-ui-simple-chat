import { useMediaQuery } from "@/hooks/use-media-query";

/** True when the user asked the system for less motion; charts then draw without animating. */
export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
