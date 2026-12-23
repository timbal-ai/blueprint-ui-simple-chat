import { useState, type HTMLAttributes } from "react";
import { lineKey } from "@/house/controls/line-plot";

/** One stop for a drawing whose marks, rather than a time axis, own the hit areas. */
export function useMarkReader(label: string, count: number, read: (index: number) => string, stride = 1) {
  const [picked, pick] = useState<number | null>(null);
  const at = picked !== null && picked < count ? picked : null;
  const reader: HTMLAttributes<HTMLDivElement> = {
    role: "slider", tabIndex: count ? 0 : -1,
    "aria-label": label, "aria-valuemin": 0, "aria-valuemax": Math.max(0, count - 1),
    "aria-valuenow": at ?? 0, "aria-valuetext": count ? read(at ?? 0) : undefined,
    onBlur: () => pick(null),
    onPointerLeave: event => { if (event.pointerType !== "touch") pick(null); },
    onKeyDown: event => {
      if (!count) return;
      const next = event.key === "ArrowDown" ? Math.min(count - 1, at === null ? 0 : at + stride)
        : event.key === "ArrowUp" ? Math.max(0, at === null ? count - 1 : at - stride)
        : lineKey(event.key, at ?? (event.key === "ArrowRight" ? -1 : count), count - 1);
      if (next === undefined || (at === null && next === null)) return;
      event.preventDefault();
      event.stopPropagation();
      pick(next);
    },
  };
  return { at, pick, reader };
}

/** Bind individual marks to the reader and choose a meaningful resting value. */
export function useStateMarks(label: string, count: number, read: (index: number) => string, initial = 0) {
  const { at, reader, pick } = useMarkReader(label, count, read);
  return {
    at,
    reader: {
      ...reader,
      "aria-valuenow": at ?? initial,
      "aria-valuetext": count ? read(at ?? initial) : undefined,
    },
    mark: (index: number) => ({
      "data-mark": index,
      onPointerMove: () => pick(index),
      onPointerDown: () => pick(index),
      style: { opacity: at === null || at === index ? 1 : 0.4 },
    }),
  };
}
