import { useLayoutEffect, useRef } from "react";

/** Account for font changes and container-query resizing, including a change
 * in a preceding label's width that only moves the selected button. */
export function useSegment(value: string) {
  const group = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const rail = group.current;
    const selected = rail?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (!rail || !selected) return;
    const measure = () => {
      rail.style.setProperty("--segment-x", `${selected.offsetLeft}px`);
      rail.style.setProperty("--segment-width", `${selected.offsetWidth}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    rail.querySelectorAll("button").forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [value]);
  return group;
}
