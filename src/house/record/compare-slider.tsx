import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { sliderScale } from "@/house/controls/slider-model";
import { pct } from "@/house/format";
import { GripVertical } from "@/house/icons";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { divider } from "./record-metrics";

export interface CompareSliderProps {
  label: string;
  /** Display-only layers sized to fill the frame. */
  before: ReactNode;
  after: ReactNode;
  vertical?: boolean;
  defaultValue?: number;
  className?: string;
}

export function CompareSlider({ label, before, after, vertical, defaultValue = 50, className }: CompareSliderProps) {
  const t = words.parts.datagrid.compare;
  const reduced = useReducedMotion();
  const [position, setPosition] = useState(() => divider(defaultValue));
  const dragStart = useRef<number | null>(null);
  const scale = sliderScale([position], 0, 100, 1);
  const percent = scale.position(position);
  function move(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const share = vertical ? (e.clientY - box.top) / box.height : (e.clientX - box.left) / box.width;
    setPosition(divider(scale.read(share), true));
  }
  return <div role="slider" tabIndex={0} aria-label={label} aria-orientation={vertical ? "vertical" : "horizontal"}
    aria-valuemin={0} aria-valuemax={100} aria-valuenow={position}
    aria-valuetext={`${t.before}: ${pct(position / 100)}, ${t.after}: ${pct(1 - position / 100)}`}
    className={cn("group relative mx-auto aspect-video w-full max-w-2xl overflow-hidden rounded-(--r-card) bg-surface-sunken select-none",
      vertical ? "touch-pan-x cursor-row-resize" : "touch-pan-y cursor-col-resize", className)}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return;
      dragStart.current = position;
      e.currentTarget.focus({ preventScroll: true });
      e.currentTarget.setPointerCapture(e.pointerId);
      move(e);
    }}
    onPointerMove={e => { if (dragStart.current !== null && e.currentTarget.hasPointerCapture(e.pointerId)) move(e); }}
    onLostPointerCapture={() => { dragStart.current = null; }}
    onPointerCancel={() => { if (dragStart.current !== null) setPosition(dragStart.current); }}
    onKeyDown={e => {
      if (e.key === "Escape" && dragStart.current !== null) {
        setPosition(dragStart.current);
        dragStart.current = null;
        return;
      }
      const key = vertical && e.key === "ArrowDown" ? "ArrowUp" : vertical && e.key === "ArrowUp" ? "ArrowDown" : e.key;
      const next = scale.destination(0, key, e.shiftKey);
      if (next === undefined) return;
      e.preventDefault();
      setPosition(divider(next));
    }}>
    <div inert className="absolute inset-0">{after}</div>
    <div inert className="absolute inset-0" style={{ clipPath: vertical ? `inset(0 0 ${100 - position}% 0)` : `inset(0 ${100 - position}% 0 0)` }}>{before}</div>
    <div aria-hidden className={cn("pointer-events-none absolute bg-card shadow-(--shadow-surface)", vertical ? "inset-x-0 h-px" : "inset-y-0 w-px")}
      style={vertical ? { top: percent } : { left: percent }} />
    <span aria-hidden className="pointer-events-none absolute grid size-8 -translate-1/2 place-items-center rounded-full bg-card text-ink shadow-(--shadow-surface) motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-110"
      style={vertical ? { left: "50%", top: `clamp(1rem, ${percent}, 100% - 1rem)` } : { top: "50%", left: `clamp(1rem, ${percent}, 100% - 1rem)` }}>
      <GripVertical className={cn("size-4", vertical && "rotate-90")} />
      {!reduced && position === 50 && <motion.span className="absolute inset-0 rounded-full border border-card"
        initial={{ scale: 1, opacity: 1 }} animate={{ scale: 1.45, opacity: 0 }} transition={{ duration: 0.22, ease: EASE_SMOOTH_OUT }} />}
    </span>
  </div>;
}
