import { useSyncExternalStore } from "react";

/** Below Tailwind's `lg` the rail is a drawer and the sheet is the whole page. */
const QUERY = "(max-width: 1023.98px)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
