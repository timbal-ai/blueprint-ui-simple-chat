import type { KeyboardEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";
import { nextChoice } from "./listbox";
import { useSegment } from "./use-segment";

interface SegmentProps {
  options: readonly { value: string; label: string; icon?: ReactNode; disabled?: boolean }[];
  value?: string;
  onValueChange: (value: string) => void;
  layout?: "stretch";
  size?: "sm" | "md";
  content?: "icon" | "icon-label";
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export function SegmentedControl({ options, value, onValueChange, layout, size, content, className, ...name }: SegmentProps) {
  const current = value ?? options.find((item) => !item.disabled)?.value;
  const group = useSegment(current ?? "");
  const selected = options.findIndex((item) => item.value === current);
  const tabStop = selected >= 0 && !options[selected].disabled ? selected : nextChoice(options, -1, "Home");
  const small = size === "sm";
  const icon = content === "icon";

  function navigate(event: KeyboardEvent, index: number) {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const target = nextChoice(options, index, event.key, true);
    if (target < 0) return;
    group.current?.querySelectorAll("button")[target]?.focus();
    if (selected !== target) onValueChange(options[target].value);
  }

  return (
    <div {...name} ref={group} role="radiogroup" data-slot="segmented-control"
      className={cn("choice-segments relative inline-flex max-w-full items-center gap-0.5 rounded-(--control-radius) p-1", small ? "h-8" : "h-9", layout && "w-full", className)}>
      {selected >= 0 && <span data-slot="segment-pill" className="pointer-events-none absolute inset-y-1 left-0 rounded-(--control-inner)" />}
      {options.map((item, index) => (
        <button type="button" key={item.value} role="radio" aria-checked={index === selected} disabled={item.disabled}
          aria-label={icon ? item.label : undefined} tabIndex={index === tabStop ? 0 : -1}
          onKeyDown={(event) => navigate(event, index)} onClick={() => { if (index !== selected) onValueChange(item.value); }}
          className={cn(
            "relative flex min-w-0 items-center justify-center rounded-(--control-inner) font-medium outline-none disabled:opacity-50",
            small ? "h-6 gap-1.5 text-body" : "h-7 gap-2 text-sm leading-5",
            icon ? (small ? "w-7" : "w-8") : (small ? "px-2.5" : "px-3"),
            layout && "flex-1", selected === index ? "text-ink" : "text-ink-secondary hover:text-ink",
          )}>
          {content && item.icon && <span aria-hidden className="grid size-4 shrink-0 place-items-center [&_svg]:size-4">{item.icon}</span>}
          {!icon && <span className="truncate">{item.label}</span>}
        </button>
      ))}
    </div>
  );
}
