import { useLayoutEffect, useRef, useState } from "react";

/** Longest leading run that fits. When the selected tab is folded, its
 * name and count replace the More label, so reserve that width instead. */
export function tabFit(available: number, widths: number[], more: number, selected: number, gap: number, arrow: number) {
  let used = 0;
  let count = 0;
  for (const [index, width] of widths.entries()) {
    used += width + (index === 0 ? 0 : gap);
    if (used > available) break;
    const button = selected > index ? widths[selected] + arrow : more;
    if (index === widths.length - 1 || used + gap + button <= available) count = index + 1;
  }
  return count;
}

export function useTabFit(selected: number, size: number) {
  const strip = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(size);
  useLayoutEffect(() => {
    const bar = strip.current;
    const labels = ruler.current;
    if (!bar || !labels) return;
    const measure = () => {
      const widths = Array.from(labels.children, (node) => node.getBoundingClientRect().width);
      const more = widths.pop() ?? 0;
      const plain = widths.pop() ?? 0;
      const gap = parseFloat(getComputedStyle(bar).columnGap);
      setCount(tabFit(bar.clientWidth, widths, more, selected, gap, more - plain));
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(bar);
    for (const child of labels.children) resize.observe(child);
    return () => resize.disconnect();
  }, [selected, size]);
  return { strip, ruler, count };
}
