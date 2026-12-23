import { useEffect, useRef, useState } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Tooltip } from "@/stacks/ui/tooltip";
import { Select, type SelectOption } from "./select";
import { Slider } from "./slider";
import { sliderScale } from "./slider-model";
import "@/styles/choice.css";

export type TuneRow = { id: string; label: string } & (
  | { options: readonly SelectOption[]; value: string; onChange: (next: string) => void }
  | { min: number; max: number; step?: number; value: number; hint?: string; formatValue?: (value: number) => string; onChange: (next: number) => void }
);

export interface TunePanelProps {
  label: string;
  rows: readonly TuneRow[];
  onReset: () => void;
}

export function TunePanel({ label, rows, onReset }: TunePanelProps) {
  const [hint, setHint] = useState<string>();
  const hold = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hold.current), []);

  return (
    <section aria-label={label} className="choice-card flex max-w-md flex-col gap-2">
      <div className="flex items-center justify-between gap-2 font-medium">
        {label}<Button variant="secondary" size="xs" onClick={onReset}>{words.parts.choice.tune.reset}</Button>
      </div>
      {rows.map(row => {
        if ("options" in row) return (
          <div key={row.id} className="flex items-center justify-between gap-3">
            {row.label}
            <Select className="min-w-0 max-w-48" aria-label={row.label} options={row.options} value={row.value} onValueChange={row.onChange} />
          </div>
        );
        const scale = sliderScale([row.value], row.min, row.max, row.step ?? 1);
        const [point] = scale.points;
        const ticks = row.step ? (row.max - row.min) / row.step : 0;
        return (
          <Tooltip key={row.id} content={row.hint} disabled={!row.hint} delay={500}
            open={hint === row.id} onOpenChange={open => setHint(current => open ? row.id : current === row.id ? undefined : current)}>
            <div className="choice-tune relative w-full rounded-xl border border-hairline"
              onPointerDown={e => {
                if (!row.hint || !e.isPrimary || e.button !== 0) return;
                window.clearTimeout(hold.current);
                hold.current = window.setTimeout(() => setHint(row.id), 500);
              }}
              onPointerMove={e => {
                if (!e.buttons || !e.isPrimary) return;
                window.clearTimeout(hold.current);
                const box = e.currentTarget.getBoundingClientRect();
                const excess = Math.max(0, e.clientX - box.right, box.left - e.clientX);
                e.currentTarget.style.transformOrigin = e.clientX < box.left ? "right" : "left";
                e.currentTarget.style.setProperty("--tune-pull", String(1 + Math.min(8, excess / 5) / box.width));
              }}
              onLostPointerCapture={e => {
                window.clearTimeout(hold.current);
                setHint(undefined);
                e.currentTarget.style.removeProperty("--tune-pull");
              }}>
              {Number.isInteger(ticks) && ticks > 1 && ticks <= 20 &&
                <div aria-hidden className="absolute inset-x-0 bottom-1 flex justify-evenly">
                  {Array.from({ length: ticks - 1 }, (_, i) => <span key={i} className="h-1 w-px bg-ink-tertiary" />)}
                </div>}
              <Slider aria-label={row.label} value={[point]} min={row.min} max={row.max} step={row.step}
                formatValue={row.formatValue} onValueChange={([next]) => row.onChange(next)} />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-between gap-2 px-3">
                <span className="truncate">{row.label}</span>
                <span className="shrink-0 font-medium tabular-nums">{row.formatValue?.(point) ?? num(point, 12)}</span>
              </div>
            </div>
          </Tooltip>
        );
      })}
    </section>
  );
}
