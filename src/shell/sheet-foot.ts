import { useLayoutEffect, type RefObject } from "react";

/**
 * Says where the sheet's foot is to what floats there but is drawn on the
 * body (the toasts): its centre line and how far its bottom edge is above the
 * window's, as `--sheet-mid-x` and `--sheet-bottom` on the root. The toasts
 * and the list share the pill's actual height: the phone button is smaller
 * than the capsule, and a draft can grow onto several lines.
 */
export function useSheetFoot(sheet: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = sheet.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const pill = element.querySelector<HTMLElement>(':scope > [data-slot="copilot-pill"]');
    const root = document.documentElement;
    const write = () => {
      const box = element.getBoundingClientRect();
      const pillHeight = pill?.getBoundingClientRect().height;
      root.style.setProperty("--sheet-mid-x", `${box.left + box.width / 2}px`);
      root.style.setProperty("--sheet-bottom", `${Math.max(0, window.innerHeight - box.bottom)}px`);
      if (pillHeight) root.style.setProperty("--sheet-pill-h", `${pillHeight}px`);
    };
    write();
    const observer = new ResizeObserver(write);
    observer.observe(element);
    if (pill) observer.observe(pill, { box: "border-box" });
    window.addEventListener("resize", write);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", write);
      root.style.removeProperty("--sheet-mid-x");
      root.style.removeProperty("--sheet-bottom");
      root.style.removeProperty("--sheet-pill-h");
    };
  }, [sheet]);
}
