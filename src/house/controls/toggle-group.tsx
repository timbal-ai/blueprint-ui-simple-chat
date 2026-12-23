import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";
import { nextChoice } from "./listbox";

export interface ToggleGroupItem {
  label: string;
  value: string;
  icon?: ReactNode;
  disabled?: boolean;
}

type Selection<T> = { value?: T; defaultValue?: T; onValueChange?: (value: T) => void };
export type ToggleGroupProps = {
  items: readonly ToggleGroupItem[];
  size?: "sm" | "md";
  content?: "icon" | "label" | "icon-label";
  className?: string;
  "aria-label"?: string;
} & (({ type: "multiple" } & Selection<string[]>) | ({ type?: "single" } & Selection<string>));

/** Radios activate on navigation; independent buttons wait for Space or Enter. */
export function ToggleGroup(props: ToggleGroupProps) {
  const { items, size, content = "icon-label", className } = props;
  const multiple = props.type === "multiple";
  const [local, setLocal] = useState(props.defaultValue);
  const selection = props.value ?? local;
  const checked = (key: string) => Array.isArray(selection) ? selection.includes(key) : key === selection;
  const [cursor, setCursor] = useState<string>();
  const [hint, setHint] = useState<string>();
  const group = useRef<HTMLDivElement>(null);
  const current = items.findIndex((item) => !item.disabled && (cursor && multiple ? cursor === item.value : checked(item.value)));
  const stop = current < 0 ? nextChoice(items, -1, "Home") : current;
  const small = size === "sm";
  const icons = content === "icon";

  function choose(key: string) {
    if (props.type === "multiple") {
      const prior = Array.isArray(selection) ? selection : [];
      const next = checked(key) ? prior.filter((entry) => entry !== key) : [...prior, key];
      if (props.value === undefined) setLocal(next);
      props.onValueChange?.(next);
    } else if (!checked(key)) {
      if (props.value === undefined) setLocal(key);
      props.onValueChange?.(key);
    }
  }

  function navigate(event: KeyboardEvent, index: number) {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = nextChoice(items, index, event.key, true);
    if (next < 0) return;
    group.current?.querySelectorAll("button")[next]?.focus();
    if (!multiple) choose(items[next].value);
  }

  return (
    <div ref={group} role={multiple ? "group" : "radiogroup"} aria-label={props["aria-label"]}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setCursor(undefined); }}
      className={cn("choice-segments inline-flex max-w-full items-center gap-0.5 rounded-full p-1", className)}>
      {items.map((item, index) => {
        const on = checked(item.value);
        const button = (
          <button key={item.value} type="button" role={multiple ? undefined : "radio"} disabled={item.disabled}
            aria-pressed={multiple ? on : undefined} aria-checked={multiple ? undefined : on}
            aria-label={icons ? item.label : undefined} tabIndex={stop === index ? 0 : -1}
            onFocus={() => setCursor(item.value)} onKeyDown={(event) => navigate(event, index)} onClick={() => choose(item.value)}
            className={cn(
              "choice-toggle relative flex min-w-0 items-center justify-center rounded-full font-medium outline-none disabled:opacity-50",
              small ? "h-7 gap-1.5 text-body" : "h-8 gap-2 text-sm leading-5",
              icons ? (small ? "w-7" : "w-8") : (small ? "px-2.5" : "px-3"),
              on ? "text-ink" : "text-ink-secondary enabled:hover:text-ink",
            )}>
            {content !== "label" && item.icon && <span aria-hidden className="relative grid size-4 shrink-0 place-items-center [&_svg]:size-4">{item.icon}</span>}
            {!icons && <span className="relative truncate">{item.label}</span>}
          </button>
        );
        if (!icons) return button;
        return (
          <Tooltip key={item.value} content={item.label} delay={700} open={hint === item.value}
            onOpenChange={(open) => {
              // Icon labels are announced on focus. Only show a visual hint on hover.
              if (!open) setHint((previous) => previous === item.value ? undefined : previous);
              else if (group.current?.querySelectorAll("button")[index]?.matches(":hover")) setHint(item.value);
            }}>
            {button}
          </Tooltip>
        );
      })}
    </div>
  );
}
