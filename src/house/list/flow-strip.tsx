import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { flowColumns, STEP_GAP } from "@/house/list/flow-strip-fit";
import { cn } from "@/lib/utils";
import { Badge, type BadgeTone } from "@/stacks/ui/badge";
import { Tooltip } from "@/stacks/ui/tooltip";

export interface FlowStep {
  id: string;
  title: string;
  /** How many records stand on the step now. None says nothing. */
  count?: number;
  /** Who takes part, when it is not the normal case ("Review", "Mixed"): a word in its tone. The normal case says nothing. */
  tag?: { label: string; tone: BadgeTone };
  /** What the step does and what it leaves to a person: a hover or a Tab away. */
  detail?: ReactNode;
}

/**
 * A process as one line: its steps in order and how many records stand on
 * each now. A step is a button: pick it and the list it heads shows only what
 * is there (`active` is the list's own step filter, `onPick` sets it; picking
 * the one step already alone widens it again).
 *
 * The steps always show whole and never move sideways. They share the strip's
 * own width (not the window's, so a docked copilot counts): all in a row while
 * a title fits in two lines, then in two rows as even as they come (nine is
 * five over four), then three by three, and narrower, on a phone, a numbered
 * list, one step a line, so what the strip heads still starts on the first
 * screen (`flowColumns`).
 */
export function FlowStrip({
  steps,
  label,
  active = [],
  onPick,
  className,
}: {
  steps: FlowStep[];
  /** Names the group of steps ("Steps of the process"). */
  label: string;
  /** The steps the list is narrowed to, none when it is not. */
  active?: string[];
  /** Narrow the list to a step, or, on the one already alone, widen it again (`null`). */
  onPick?: (id: string | null) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWidth((previous) => (previous === node.clientWidth ? previous : node.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const columns = width ? flowColumns(steps.length, width) : null;
  const grid = columns !== null;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      data-layout={grid ? "grid" : "list"}
      className={cn("min-w-0", grid ? "grid" : "flex flex-col gap-0.5", className)}
      style={grid ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: STEP_GAP } : undefined}
    >
      {steps.map((step, index) => {
        const on = active.includes(step.id);
        const face = cn(
          "w-full min-w-0 rounded-xl border text-left outline-none transition-colors focus-visible:shadow-(--shadow-focus)",
          grid ? "flex flex-col gap-1 px-3 pt-2 pb-2.5" : "flex items-center gap-2 px-2 py-1.5",
          on ? "border-ink bg-fill" : cn("bg-card", onPick && "hover:bg-fill", grid ? "border-hairline" : "border-transparent"),
        );
        const inside = (
          <>
            <span className={cn("flex min-w-0 items-center gap-1.5", grid ? "h-5" : "contents")}>
              <span className={cn("shrink-0 text-xs text-ink-tertiary tabular-nums", grid ? null : "w-5")}>{index + 1}</span>
              {grid ? <Marks step={step} /> : null}
            </span>
            <span className={cn("min-w-0 text-sm text-pretty text-ink", grid ? "line-clamp-2" : "flex-1 truncate")}>{step.title}</span>
            {grid ? null : <Marks step={step} />}
          </>
        );
        const button = onPick ? (
          <button key={step.id} type="button" aria-pressed={on} onClick={() => onPick(on && active.length === 1 ? null : step.id)} className={face}>
            {inside}
          </button>
        ) : (
          <div key={step.id} tabIndex={step.detail ? 0 : undefined} className={face}>
            {inside}
          </div>
        );
        return step.detail ? (
          <Tooltip key={step.id} size="md" title={step.title} content={step.detail} placement="bottom">
            {button}
          </Tooltip>
        ) : (
          button
        );
      })}
    </div>
  );
}

function Marks({ step }: { step: FlowStep }) {
  if (!step.tag && !step.count) return null;
  return (
    <span className="ml-auto flex shrink-0 items-center gap-1.5">
      {step.tag ? (
        <Badge size="sm" tone={step.tag.tone}>
          {step.tag.label}
        </Badge>
      ) : null}
      {step.count ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1.5 text-xs font-medium text-card tabular-nums">{step.count}</span> : null}
    </span>
  );
}
