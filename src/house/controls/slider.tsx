import { useRef, useState, type PointerEvent } from "react";

import { num } from "@/house/format";
import { words } from "@/house/locale";
import { sliderScale } from "./slider-model";
import "@/styles/slider.css";

export interface SliderProps {
  "aria-label": string;
  value: readonly number[];
  onValueChange: (next: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: "sm" | "md" | "lg";
  /** Form field for a single position. */
  name?: string;
  disabled?: boolean;
  formatValue?: (value: number) => string;
}

/** A controlled position, or two ordered endpoints. The usable rail starts
 * and ends at the centres of the handles, not at their outer edges. */
export function Slider({
  "aria-label": name, value, onValueChange, min = 0, max = 100, step = 1, size = "md", disabled, formatValue, name: field,
}: SliderProps) {
  const scale = sliderScale(value, min, max, step);
  const range = scale.points.length === 2;
  const rail = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ id: number; handle: number } | null>(null);
  // Chrome can retain :focus-visible when focus moves programmatically
  // from a keyboard stop during pointerdown. Release must hide the reading.
  const [pointerFocus, setPointerFocus] = useState(false);

  function change(handle: number, target: number) {
    const next = scale.update(handle, target);
    if (!disabled && next) onValueChange(next);
  }

  function scrub(event: PointerEvent<HTMLDivElement>) {
    if (!rail.current || disabled || !event.isPrimary) return;
    const { left, width } = rail.current.getBoundingClientRect();
    if (!width) return;
    const target = scale.read((event.clientX - left) / width);
    if (event.type === "pointerdown") {
      if (event.button !== 0 || drag) return;
      const handle = scale.closest(target);
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      rail.current.querySelectorAll<HTMLElement>('[role="slider"]')[handle].focus({ preventScroll: true });
      setPointerFocus(true);
      setDrag({ id: event.pointerId, handle });
      change(handle, target);
    } else if (drag?.id === event.pointerId) {
      if (size === "lg") event.currentTarget.style.setProperty("--drag-width", String(1.08 + Math.min(0.22, Math.abs(event.movementX) / 100)));
      change(drag.handle, target);
    }
  }

  return (
    <div
      className="house-slider"
      data-size={size}
      data-disabled={disabled || undefined}
      data-dragging={!!drag || undefined}
      data-pointer-focus={pointerFocus || undefined}
      onPointerDown={scrub}
      onPointerMove={drag ? scrub : undefined}
      onLostPointerCapture={() => setDrag(null)}
      onBlur={() => setPointerFocus(false)}
    >
      {field && !range && <input type="hidden" disabled={disabled} name={field} value={scale.points[0]} />}
      <div ref={rail} className="slider-scale">
        <span
          aria-hidden
          className="slider-interval"
          data-range={range || undefined}
          style={{
            left: range ? scale.position(scale.points[0]) : "var(--slider-start)",
            right: `calc(100% - ${scale.position(scale.points[range ? 1 : 0])})`,
          }}
        />
        {scale.points.map((point, index) => {
          const bounds = scale.limits(index);
          const text = formatValue ? formatValue(point) : num(point, 12);
          return (
            <span
              key={index}
              role="slider"
              aria-orientation="horizontal"
              aria-label={!range ? name : index === 0 ? words.slider.from(name) : words.slider.to(name)}
              aria-valuemin={bounds.min}
              aria-valuemax={bounds.max}
              aria-valuenow={point}
              aria-valuetext={text}
              aria-disabled={disabled}
              tabIndex={disabled ? -1 : 0}
              className="slider-handle"
              data-dragging={drag?.handle === index || undefined}
              style={{ left: scale.position(point) }}
              onKeyDown={(event) => {
                if (disabled || event.altKey || event.metaKey || event.ctrlKey) return;
                const target = scale.destination(index, event.key, event.shiftKey);
                if (target === undefined) return;
                setPointerFocus(false);
                event.preventDefault();
                event.stopPropagation();
                change(index, target);
              }}
            >
              <span aria-hidden className="slider-reading text-xs font-medium tabular-nums">{text}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
