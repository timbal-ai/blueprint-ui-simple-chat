import { useLayoutEffect, type RefObject } from "react";

const place = (element: HTMLElement | null, name: string, value: string) => {
  if (element && element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value);
};

/**
 * Says where the sheet's foot is to what floats there but is drawn on the
 * body (the toasts): its centre line and how far its bottom edge is above the
 * window's, as `--sheet-mid-x` and `--sheet-bottom`. The toasts and the list
 * share the pill's actual height: the phone button is smaller than the
 * capsule, and a draft can grow onto several lines.
 *
 * The centre moves on every frame while the rail folds or the copilot docks,
 * so it goes on the toasts alone: a property that changes on the root styles
 * the whole document again. The other two hold still there, on the root.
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
      place(document.querySelector<HTMLElement>(".house-toaster"), "--sheet-mid-x", `${box.left + box.width / 2}px`);
      place(root, "--sheet-bottom", `${Math.max(0, window.innerHeight - box.bottom)}px`);
      if (pillHeight) place(root, "--sheet-pill-h", `${pillHeight}px`);
    };
    write();
    const observer = new ResizeObserver(write);
    observer.observe(element);
    if (pill) observer.observe(pill, { box: "border-box" });
    window.addEventListener("resize", write);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", write);
      document.querySelector<HTMLElement>(".house-toaster")?.style.removeProperty("--sheet-mid-x");
      root.style.removeProperty("--sheet-bottom");
      root.style.removeProperty("--sheet-pill-h");
    };
  }, [sheet]);
}
