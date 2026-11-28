import { useId, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";

import { tabsTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * One-of-N choice (a time range, a metric, a view mode): the platform's
 * segmented control. A soft grey track at the control cut, and a thumb that is
 * a paper button face sitting 1px inside it and sliding between segments on
 * the tabs recipe.
 *
 * A radio group: arrow keys, Home and End move the selection, and the focus
 * halo surrounds the whole track rather than hugging the thumb.
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  /** Accessible name for the group. */
  label: string;
  className?: string;
}) {
  const thumbId = useId();
  const reduce = useReducedMotion();

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = ARROW_STEP[event.key];
    const edge = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : undefined;
    if (step === undefined && edge === undefined) return;
    const radios = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
    const from = radios.indexOf(event.target as HTMLButtonElement);
    const current = from === -1 ? options.findIndex((option) => option.value === value) : from;
    const next = edge ?? (current + step + options.length) % options.length;
    event.preventDefault();
    onChange(options[next].value);
    radios[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-slot="segmented"
      onKeyDown={onKeyDown}
      className={cn(
        "relative inline-flex h-8 shrink-0 items-stretch rounded-lg bg-seg-track p-px transition-shadow duration-(--duration-quick) ease-(--ease-smooth-out) motion-reduce:transition-none has-[[role=radio]:focus-visible]:shadow-(--shadow-focus)",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-0 inline-flex min-w-9 items-center justify-center rounded-[calc(var(--radius-lg)-1px)] px-2.5 text-sm tabular-nums outline-none transition-colors duration-(--tabs-dur) ease-(--tabs-ease) select-none",
              active ? "text-seg-fg" : "text-seg-fg/70 hover:text-seg-fg",
            )}
          >
            {active ? (
              <motion.span
                layoutId={thumbId}
                data-slot="segmented-thumb"
                className="absolute inset-0 -z-10 rounded-[calc(var(--radius-lg)-1px)] border border-(--btn-secondary-border) [background-image:var(--btn-secondary-face)] shadow-(--shadow-btn-secondary)"
                transition={tabsTransition(reduce)}
              />
            ) : null}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
