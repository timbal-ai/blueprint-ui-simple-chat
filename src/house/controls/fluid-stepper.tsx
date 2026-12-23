import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { num } from "@/house/format";
import { Minus, Plus } from "@/house/icons";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { stepValue } from "./field-values";
import "@/styles/field-parts.css";

export interface FluidStepperProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}

export function FluidStepper({ label, value, min = 0, max = Number.MAX_SAFE_INTEGER, step = 1, onChange }: FluidStepperProps) {
  const t = words.parts.fields.stepper;
  const reduce = useReducedMotion();
  const [pull, setPull] = useState(0);
  function move(direction: number) {
    const next = stepValue(value, direction * step, min, max);
    if (next !== value) { setPull(0); onChange(next); }
    else setPull(n => direction * (Math.abs(n) + 1));
  }
  function button(direction: number) {
    const less = direction < 0;
    const Icon = less ? Minus : Plus;
    return <button type="button" aria-label={`${less ? t.less : t.more}: ${label}`}
      className="field-key stepper-key grid size-8 place-items-center rounded-full shadow-(--shadow-btn-secondary-face) max-sm:size-11 aria-disabled:opacity-40"
      aria-disabled={less ? value <= min : value >= max} onClick={() => move(direction)}>
      <Icon className="size-4" aria-hidden />
    </button>;
  }
  return <div role="group" aria-label={label} className="field-part inline-flex items-center gap-1 rounded-full bg-muted p-1 text-body text-ink">
    {button(-1)}
    <div tabIndex={0} role="spinbutton" aria-label={label} aria-valuenow={value} aria-valuemin={min} aria-valuemax={max}
      className="min-w-12 rounded-full text-center font-medium tabular-nums"
      onKeyDown={e => {
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
          e.preventDefault();
          if (e.key === "Home" || e.key === "End") onChange(e.key === "Home" ? min : max);
          else move(e.key === "ArrowDown" ? -1 : 1);
        }
      }}>
      <motion.span className="block" key={`${value}:${pull}`} initial={reduce ? false : { x: 0, scale: pull ? 1 : .94 }}
        animate={{ x: reduce ? 0 : [0, Math.sign(pull) * 5, 0], scale: 1 }}
        transition={{ duration: .2, ease: EASE_SMOOTH_OUT }}>{num(value, 10)}</motion.span>
    </div>
    {button(1)}
  </div>;
}
