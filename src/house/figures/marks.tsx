import { useEffect, useRef, useState } from "react";

import { STATES, type StateId } from "@/app/states";
import { sparkPoints, sparkPath, type TrendValue } from "@/house/figures/trend-math";
import type { Tone } from "@/house/state/define";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";

/**
 * Marks are flat fills with no edge: no outline, no ring, no inner border. A
 * mark never carries the meaning alone: a word or a figure stands beside it.
 * A mark takes a tone (a state's is `STATES[key].tone`; `SplitBar` also takes
 * the key itself), never a colour of its own.
 */

/** The dot before a row that says how it stands. Always beside words. */
export function ToneMark({ tone, className }: { tone: Tone; className?: string }) {
  return <span aria-hidden data-tone={tone} className={cn("size-1.5 shrink-0 rounded-full bg-tone-mark", className)} />;
}

/** A share in a table cell: 64 px, no figure of its own (the figure is the cell's text). Grey unless a tone is given. `value` out of `max`, a fraction without one. */
export function Meter({ value, max = 1, tone, className }: { value: number; max?: number; tone?: Tone; className?: string }) {
  return (
    <span aria-hidden className={cn("relative block h-1.5 w-16 overflow-hidden rounded-full bg-fill", className)}>
      <span
        data-tone={tone}
        className={cn("absolute inset-y-0 left-0 rounded-full", tone ? "bg-tone-mark" : "bg-ink-secondary")}
        style={{ width: `${max > 0 ? Math.max(0, Math.min(1, value / max)) * 100 : 0}%` }}
      />
    </span>
  );
}

export interface SplitPart {
  key: string;
  value: number;
  /** The part's colour: a state's key from `src/app/states.ts`, or a tone. */
  state?: StateId | (string & {});
  tone?: Tone;
  /** What the part is, said on hover and to a screen reader. */
  label?: string;
}

/** Parts of a whole as one bar: a team's work by state, a month by kind. */
export function SplitBar({ parts, className }: { parts: SplitPart[]; className?: string }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const shown = parts.filter((part) => part.value > 0);
  const known = (part: SplitPart) => (part.state ? STATES[part.state as StateId] : undefined);
  const nameOf = (part: SplitPart) => part.label ?? known(part)?.label ?? part.key;
  return (
    <span
      role="img"
      aria-label={shown.map((part) => `${nameOf(part)} ${part.value}`).join(", ")}
      className={cn("flex h-2 w-full gap-0.5 overflow-hidden rounded-full", total > 0 ? null : "bg-fill", className)}
    >
      {total > 0
        ? shown.map((part) => (
            <span key={part.key} className="flex h-full min-w-0.5" style={{ width: `${(part.value / total) * 100}%` }}>
              <Tooltip content={`${nameOf(part)} · ${part.value}`} className="flex h-full w-full">
                <span data-tone={part.tone ?? known(part)?.tone ?? "neutral"} className="block h-full w-full bg-tone-mark" />
              </Tooltip>
            </span>
          ))
        : null}
    </span>
  );
}

/**
 * The trend behind a number: 22 px tall, no axis, read for its shape alone. A
 * `null` is a point with no value yet: the line breaks there and does not fall
 * to zero, and the dot sits on the last value.
 */
export function Sparkline({ values, tone, height = 22 }: { values: TrendValue[]; tone?: Tone | "brand"; height?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const points = sparkPoints(values, width, height);
  const last = points.filter((point) => point !== null).at(-1);
  if (width === 0 || values.length < 2 || !last) return <div ref={ref} className="w-full" style={{ height }} />;
  const color = tone === "brand" ? "var(--brand)" : tone ? "var(--tone-mark)" : "var(--ink-tertiary)";
  return (
    <div ref={ref} data-tone={tone === "brand" ? undefined : tone} className="w-full" style={{ height }}>
      <svg width={width} height={height} aria-hidden className="overflow-visible">
        <path d={sparkPath(points)} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        <circle cx={last.x} cy={last.y} r={2} fill={color} />
      </svg>
    </div>
  );
}
