import { useState } from "react";
import { PlanningFrame } from "./planning-frame";
import { NumberInput } from "@/stacks/ui/number-input";
import { LOCALE, num } from "@/house/format";
import { words } from "@/house/locale";
import { Building, Check } from "@/house/icons";
import { cn } from "@/lib/utils";
import { seatBalance, type Seating } from "./capacity";

export type { Seating } from "./capacity";
export interface RoomLayoutCapacityProps {
  detail?: string;
  label: string;
  layouts: readonly Seating[];
  initialGuests: number;
  onPreview?: (layout: string, guests: number) => void;
  className?: string;
}

export function RoomLayoutCapacity({
  label,
  layouts,
  initialGuests,
  onPreview,
  className,
  detail,
}: RoomLayoutCapacityProps) {
  const say = words.work.planning.room;
  const [guests, setGuests] = useState(initialGuests);
  const [choice, setChoice] = useState(layouts[0]?.id);
  const active = layouts.find((layout) => layout.id === choice) ?? layouts[0];
  const valid = guests >= 0 && Number.isSafeInteger(guests);
  if (!active) return <p className="text-body text-ink-secondary">{say.empty}</p>;
  const { capacity, remaining } = seatBalance(active, guests);
  const t = words.work.planning.detail;
  const update = (value: number) => {
    setGuests(value);
    onPreview?.(active.id, value);
  };
  const status = (n: number) => (n ? `${n < 0 ? say.short : say.spare} · ${num(Math.abs(n))}` : say.exact);
  const widest = Math.max(1, ...active.rows);
  return (
    <PlanningFrame
      label={label}
      icon={<Building />}
      attention={valid && remaining < 0}
      detail={detail}
      className={className}
      status={valid && `${active.label} · ${status(remaining)}`}
    >
      <div className="grid gap-4 @xl:grid-cols-2">
        <div className="flex flex-col items-center gap-3 rounded-xl bg-surface-sunken p-4">
          <div className="flex w-full flex-wrap items-baseline justify-between gap-1">
            <span className="text-heading font-medium">{active.label}</span>
            {valid && (
              <span className="text-body text-ink-secondary tabular-nums">
                <span className="text-figure font-medium text-ink">{num(Math.min(guests, capacity))}</span> /{" "}
                {num(capacity)}
              </span>
            )}
          </div>
          <div className="w-full rounded-lg bg-card py-1 text-center text-xs">{t.front}</div>
          {capacity > 0 && (
            <div aria-hidden className="flex w-full max-w-64 flex-col items-center gap-1.5">
              {active.rows.map((count, r) => {
                const prior = active.rows.slice(0, r).reduce((n, seats) => n + seats, 0);
                return (
                  <div
                    key={r}
                    className={cn("flex justify-center gap-1", active.desks && "rounded-lg bg-fill px-2 pt-3 pb-1")}
                    style={{ width: `${(count / widest) * 100}%` }}
                  >
                    {Array.from({ length: count }, (_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "aspect-square min-w-0 max-w-5 flex-1 rounded-sm",
                          i === Math.ceil(count / 2) && "ml-3",
                          valid && prior + i < guests ? "bg-ink-secondary" : "inset-ring inset-ring-dash",
                        )}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          )}
          {valid && remaining < 0 && (
            <div className="w-full rounded-lg border border-dashed border-dash p-3 text-xs">
              {t.overflow} · {num(-remaining)}
              <div className="mt-2 flex flex-wrap gap-1">
                {Array.from({ length: Math.min(20, -remaining) }, (_, i) => (
                  <span key={i} className="size-5 rounded-md border border-dashed border-ink-secondary" />
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="space-y-3">
          <div className="max-w-44">
            <NumberInput
              label={say.count}
              variant="split"
              locale={LOCALE}
              min={0}
              max={Number.MAX_SAFE_INTEGER}
              value={guests}
              error={valid ? undefined : say.invalid}
              onValueChange={update}
            />
          </div>
          <h4 className="text-heading font-medium">{say.layout}</h4>
          <ul aria-live="polite" className="space-y-2">
            {layouts.map((layout) => {
              const balance = seatBalance(layout, guests);
              return (
                <li key={layout.id}>
                  <button
                    type="button"
                    aria-pressed={layout === active}
                    onClick={() => {
                      setChoice(layout.id);
                      if (valid) onPreview?.(layout.id, guests);
                    }}
                    className="flex w-full flex-wrap items-center gap-2 rounded-xl border border-hairline p-3 text-left tabular-nums hover:bg-fill-hover aria-pressed:border-brand aria-pressed:bg-brand-tint"
                  >
                    <span
                      aria-hidden
                      className={
                        layout === active
                          ? "grid size-4 place-items-center rounded-full bg-brand text-card"
                          : "size-4 rounded-full border border-ink-tertiary"
                      }
                    >
                      {layout === active && <Check className="size-3" />}
                    </span>
                    <span className="min-w-32 flex-1">
                      <span className="text-sm font-medium">
                        {layout.label} · {num(balance.capacity)}
                      </span>
                      <span className="mt-1 block text-xs text-ink-secondary">{layout.detail}</span>
                      {valid && balance.remaining < 0 && (
                        <span className="block text-xs text-ink-secondary">
                          {words.work.planning.calendar.shortage(num(-balance.remaining))}
                        </span>
                      )}
                    </span>
                    {valid && <span className="text-xs">{status(balance.remaining)}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </PlanningFrame>
  );
}
