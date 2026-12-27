import { Pencil } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { ChartWash } from "@/house/charts/chart-fill";
import { useId, useRef, useState } from "react";
import { FloatingPanel } from "@/house/menu/floating-panel";
import { displayAmount, editAmount } from "@/house/controls/amount-model";

import { minorCurrency, num, compact } from "@/house/format";
import { words } from "@/house/locale";
import { editedFrom } from "@/lib/typed-decimal";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { forecast, ratio } from "./analysis";
import { Figure, SaveChange, type FigureProps } from "./figure";

/** Amounts in minor units. Project at the average pace of the elapsed days. */
export function BudgetPace({
  spent,
  limit,
  elapsed,
  days,
  volume,
  unitLabel,
  currency,
  note,
  onSave,
  ...props
}: FigureProps & {
  spent: number;
  limit: number;
  elapsed: number;
  days: number;
  volume: number;
  unitLabel: string;
  currency?: string;
  note?: string;
  onSave: (limit: number) => void | Promise<void>;
}) {
  const { budget: say, common } = words.work.usage;
  const { unit, format } = minorCurrency(currency);
  const [draft, set] = useState<string>();
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const open = draft !== undefined;
  function close() {
    set(undefined);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }
  const digits = Math.round(Math.log10(unit));
  const next = Math.round((editAmount(draft ?? "", digits).value ?? -1) * unit);
  const projected = forecast(spent, elapsed, days);
  const wash = useId();
  const used = ratio(spent, limit);
  return (
    <Figure {...props} action={<span className="text-xs text-ink-secondary">{note}</span>}>
      <div className="grid items-center gap-5 @2xl:grid-cols-2">
        <div>
          <p className="text-ink-secondary">
            <span className="text-2xl font-medium text-ink">{format(spent)}</span> {say.of} {format(limit)}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            {compact(volume)} {unitLabel} · {volume ? format(Math.round((spent * 1e6) / volume)) : num(null)} {say.million}
          </p>
          <div
            className="mt-3"
            onKeyDown={(event) => {
              if (open && event.key === "Escape") {
                event.stopPropagation();
                close();
              }
            }}
          >
            <Button
              ref={trigger}
              variant="outline"
              size="sm"
              leadingIcon={<Pencil />}
              aria-expanded={open}
              aria-controls={open ? panelId : undefined}
              className="mt-1 max-sm:min-h-11"
              onClick={() => (open ? close() : set(displayAmount(limit / unit, digits)))}
            >
              {say.edit}
            </Button>
            <FloatingPanel
              anchor={trigger}
              open={open}
              id={panelId}
              label={say.edit}
              onOutside={close}
              className="overflow-y-auto"
            >
              <div className="space-y-4 p-4 text-body text-ink" onMouseDown={(event) => event.stopPropagation()}>
                <Input
                  autoFocus
                  label={say.cap}
                  prefix={currency}
                  hint={say.effect}
                  inputMode="decimal"
                  value={draft ?? displayAmount(limit / unit, digits)}
                  onChange={(event) => set(editAmount(event.target.value, digits, editedFrom(event.nativeEvent, draft ?? "")).text)}
                  error={open && next < spent ? say.invalid : undefined}
                />
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" className="min-h-11" onClick={close}>
                    {words.controls.cancel}
                  </Button>
                  <SaveChange
                    before={limit}
                    after={next}
                    reset={close}
                    label={common.save}
                    onSave={onSave}
                    disabled={next < spent || !Number.isSafeInteger(next)}
                  />
                </div>
              </div>
            </FloatingPanel>
          </div>
        </div>
        <div className="space-y-3">
          <svg className="h-2 w-full rounded-full bg-fill" aria-hidden>
            <defs>
              <ChartWash id={wash} across from={0.7} to={1} />
            </defs>
            <rect height="100%" rx={4} width={`${Math.min(100, (used ?? (spent ? 1 : 0)) * 100)}%`} fill={`url(#${wash})`} />
          </svg>
          <p className="flex flex-wrap justify-between gap-2 text-xs text-ink-secondary">
            {used === null ? num(null) : `${num(used * 100, 1)}%`}
            <span>
              {say.forecast} · {projected === null ? num(null) : format(projected)}
            </span>
          </p>
          {projected !== null && (
            <p className="flex flex-wrap justify-between gap-2">
              {projected > limit ? (
                <StatusBadge tone="warning">
                  {say.over} · {format(projected - limit)}
                </StatusBadge>
              ) : (
                <>
                  {words.work.usage.reports.remaining}
                  <span className="font-medium">{format(limit - projected)}</span>
                </>
              )}
            </p>
          )}
        </div>
      </div>
    </Figure>
  );
}
