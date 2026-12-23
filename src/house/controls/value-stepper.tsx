import { useEffect, useRef, useState } from "react";
import { num } from "@/house/format";
import { Minus, Plus } from "@/house/icons";
import { words } from "@/house/locale";
import { IconButton } from "@/stacks/ui/icon-button";
import { Slider } from "./slider";
import { sliderScale } from "./slider-model";
import type { FluidSliderProps } from "./fluid-slider";
import "@/styles/choice.css";

export interface ValueStepperProps extends FluidSliderProps {
  detail?: (value: number) => string;
}

export function ValueStepper({ label, value, onChange, detail, min = 0, max = 10, step = 1, formatValue, disabled, name }: ValueStepperProps) {
  const scale = sliderScale([value], min, max, step);
  const [point] = scale.points;
  const bounds = scale.limits(0);
  const ticks = (bounds.max - bounds.min) / step;
  const [held, setHeld] = useState(0);
  const repeated = useRef(false);
  const say = words.parts.choice.value;

  useEffect(() => {
    if (!held || disabled) return;
    const next = sliderScale([value], min, max, step).update(0, value + held * step);
    if (!next) return;
    const timer = window.setTimeout(() => {
      repeated.current = true;
      onChange(next[0]);
    }, repeated.current ? 100 : 400);
    return () => window.clearTimeout(timer);
  }, [held, disabled, min, max, step, value, onChange]);

  function control(direction: number) {
    const next = scale.update(0, point + direction * step);
    return (
      <IconButton aria-label={`${direction > 0 ? say.plus : say.minus} · ${label}`} variant="outline" shape="circle"
        className="max-sm:size-11!" disabled={disabled || !next} onPointerDown={e => {
          if (e.button !== 0 || !e.isPrimary) return;
          repeated.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
          setHeld(direction);
        }} onLostPointerCapture={() => setHeld(0)}
        onClick={e => { if (next && (!repeated.current || !e.detail)) onChange(next[0]); }}>
        {direction > 0 ? <Plus /> : <Minus />}
      </IconButton>
    );
  }
  return (
    <div className="choice-card">
      <div className="flex items-center justify-between gap-2">
        {control(-1)}
        <div className="text-center tabular-nums" aria-live="polite">
          <div className="text-body text-ink-secondary">{label}</div>
          <div className="my-1 text-2xl font-medium">{formatValue?.(point) ?? num(point, 12)}</div>
          {detail && <div className="text-body text-ink-secondary">{detail(point)}</div>}
        </div>
        {control(1)}
      </div>
      <div className="choice-scale relative mt-2" data-dots={Number.isInteger(ticks) && ticks > 0 && ticks <= 12 || undefined}>
        {Number.isInteger(ticks) && ticks > 0 && ticks <= 12 &&
          <div aria-hidden className="pointer-events-none absolute inset-y-0 inset-x-2 flex items-center justify-between">
            {Array.from({ length: ticks + 1 }, (_, i) => <span key={i} className={min + step * i <= point ? "bg-brand" : "bg-ink-tertiary"} />)}
          </div>}
        <Slider aria-label={label} name={name} value={[point]} min={min} max={max} step={step} disabled={disabled}
          formatValue={formatValue} size="sm" onValueChange={([next]) => onChange(next)} />
      </div>
      <div className="flex justify-between text-xs text-ink-secondary"><span>{num(bounds.min, 12)}</span><span>{num(bounds.max, 12)}</span></div>
    </div>
  );
}
