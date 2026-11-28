import { useMediaQuery } from "@/hooks/use-media-query";

/** Below Tailwind's `lg` the rail is a drawer and the sheet is the whole page. */
export function useIsMobile() {
  return useMediaQuery("(max-width: 1023.98px)");
}

/** Below Tailwind's `sm`: a phone held upright. Dense pieces switch to their one-column form. */
export function useIsNarrow() {
  return useMediaQuery("(max-width: 639.98px)");
}
