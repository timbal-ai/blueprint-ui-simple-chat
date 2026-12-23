import { useMediaQuery } from "@/lib/use-media-query";

/** Below Tailwind's `lg` the rail is a drawer and the sheet is the whole page. */
export function useIsMobile() {
  return useMediaQuery("(max-width: 1023.98px)");
}
