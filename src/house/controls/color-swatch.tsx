import { useState } from "react";
import { num } from "@/house/format";
import { Check } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";
import { nextChoice } from "./listbox";
import "@/styles/choice.css";

export interface Swatch {
  value: string;
  label: string;
  /** A color or gradient from the product palette. */
  background?: string;
  disabled?: boolean;
}

export interface ColorSwatchProps {
  options: readonly Swatch[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  limit?: number;
  size?: "sm" | "md" | "lg";
  square?: boolean;
}

export function ColorSwatch({ options, value, onChange, label, limit, size = "md", square }: ColorSwatchProps) {
  const say = words.parts.choice.swatch;
  const [preview, setPreview] = useState<string>();
  const [expanded, setExpanded] = useState(false);
  const selected = options.find(o => o.value === value);
  const shown = expanded || !limit ? options : options.slice(0, Math.max(1, limit));
  const active = shown.find(o => o.value === value && !o.disabled) ?? shown.find(o => !o.disabled);
  return (
    <div className="text-body">
      {label && <div className="mb-1 flex gap-2 font-medium">{label}<span className="font-normal text-ink-secondary">{preview ?? selected?.label}</span></div>}
      <div className="flex flex-wrap" role="radiogroup" aria-label={label ?? say.label}>
        {shown.map((item, i) => {
          const name = item.disabled ? `${item.label} · ${say.unavailable}` : item.label;
          const checked = value === item.value;
          return (
            <Tooltip key={item.value} content={name} disabled={!!label}>
              <button type="button" role="radio" aria-checked={checked} aria-label={name} disabled={item.disabled}
                className="choice-swatch" data-size={size} tabIndex={active === item ? 0 : -1}
                onMouseEnter={() => setPreview(name)} onMouseLeave={() => setPreview(undefined)}
                onFocus={() => setPreview(name)} onBlur={() => setPreview(undefined)}
                onClick={() => onChange(item.value)}
                onKeyDown={event => {
                  if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  const next = nextChoice(shown, i, event.key, true);
                  event.currentTarget.closest('[role="radiogroup"]')?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
                  if (shown[next]) onChange(shown[next].value);
                }}>
                <span className={cn("choice-paint", square ? "rounded-lg" : "rounded-full")}
                  style={{ background: item.background ?? item.value }}>
                  {checked && !item.disabled && <Check aria-hidden className="size-4" />}
                </span>
              </button>
            </Tooltip>
          );
        })}
        {shown.length < options.length && <button type="button" className="choice-swatch text-xs" aria-label={say.more}
          onClick={event => {
            const group = event.currentTarget.parentElement;
            setExpanded(true);
            requestAnimationFrame(() => group?.querySelectorAll<HTMLElement>('[role="radio"]')[nextChoice(options, shown.length - 1, "ArrowRight", true)]?.focus());
          }}>+{num(options.length - shown.length)}</button>}
      </div>
    </div>
  );
}
