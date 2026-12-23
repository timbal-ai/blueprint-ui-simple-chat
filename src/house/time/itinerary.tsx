import { Fragment, useState, type ReactNode } from "react";
import { day, minutes, signed } from "@/house/format";
import { Building, Check, Clock, Refresh, Route, TriangleAlert, X } from "@/house/icons";
import { Panel } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { connection, tripTimes, type TripLeg } from "./trip-times";

export type { TripLeg, TripStop } from "./trip-times";
export interface ItineraryProps {
  label: string;
  legs: readonly TripLeg[];
  actions?: (leg: TripLeg) => ReactNode;
}

export function Itinerary({ label, legs, actions }: ItineraryProps) {
  const say = words.parts.datagrid.itinerary;
  const [selected, setSelected] = useState<string>();
  return (
    <Panel title={label} bodyClassName="px-3 pb-3 text-body">
      {!legs.length && <p className="text-ink-secondary">{say.empty}</p>}
      {legs.map((leg, i) => {
        const times = tripTimes(leg);
        const gap = connection(legs[i - 1], leg);
        const active = selected === leg.id;
        const Status = { confirmed: Check, changed: Refresh, cancelled: X, pending: Clock }[leg.status];
        const Kind = leg.kind === "hotel" ? Building : Route;
        const overnight = leg.kind === "hotel" || leg.kind === "car";
        const Mark = typeof gap === "number" ? Clock : TriangleAlert;
        return (
          <Fragment key={leg.id}>
            {gap !== null && (
              <div
                className={cn(
                  "ml-4 flex items-center gap-2 border-l border-dash py-2 pl-4 text-xs",
                  typeof gap === "number" ? "text-ink-secondary" : "text-warning",
                )}
              >
                <Mark aria-hidden className="size-4" />
                {typeof gap === "number" ? `${say.wait} · ${minutes(gap)} · ${leg.from.place}` : say[gap]}
              </div>
            )}
            <div
              className={cn("rounded-xl border", active ? "border-brand" : "border-transparent")}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setSelected(undefined);
                  e.currentTarget.querySelector("button")?.focus();
                }
              }}
            >
              <button
                type="button"
                data-leg
                aria-expanded={actions ? active : undefined}
                aria-pressed={!actions ? active : undefined}
                className={cn(
                  "block w-full rounded-xl p-3 text-left wrap-anywhere hover:bg-fill",
                  active ? "focus-visible:outline-none" : "focus-visible:outline-brand",
                )}
                onClick={() => setSelected(active ? undefined : leg.id)}
                onKeyDown={(e) => {
                  const next = ({ ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: legs.length - 1 } as Record<string, number>)[
                    e.key
                  ];
                  if (next === undefined) return;
                  e.preventDefault();
                  if (legs[next]) {
                    setSelected(legs[next].id);
                    const buttons = e.currentTarget.parentElement?.parentElement?.querySelectorAll<HTMLButtonElement>("[data-leg]");
                    buttons?.[next]?.focus();
                  }
                }}
              >
                <span className="flex flex-wrap items-center justify-between gap-1 text-xs text-ink-secondary">
                  <span className="flex items-center gap-2">
                    <Kind aria-hidden className="size-4" />
                    {times && day(times.from.date)} · {say[leg.kind]}
                  </span>
                  <span aria-live="polite" aria-atomic="true" className="flex items-center gap-1">
                    <span className="sr-only">{leg.label}</span>
                    <Status aria-hidden className="size-4" />
                    {say[leg.status]}
                  </span>
                </span>
                <span className="my-2 block font-medium">{leg.label}</span>
                {times ? (
                  <span className="grid grid-cols-2 gap-x-2 gap-y-1 tabular-nums sm:flex sm:items-center">
                    <span className="flex-1">
                      {times.from.clock}
                      <span className="block text-xs text-ink-secondary">{leg.from.place}</span>
                    </span>
                    <span className="order-last col-span-2 flex items-center gap-2 text-xs text-ink-secondary sm:order-none sm:flex-1">
                      <span className="hidden grow border-t border-dash sm:block" />
                      {minutes(times.duration)}
                      <span className="grow border-t border-dash" />
                    </span>
                    <span className="flex-1 text-right">
                      {times.to.clock}
                      {!!times.days && !overnight && <sup>{signed(times.days)}</sup>}
                      <span className="block text-xs text-ink-secondary">
                        {overnight && <span className="block sm:inline">{day(times.to.date)} </span>}
                        {leg.to.place}
                      </span>
                    </span>
                  </span>
                ) : (
                  <span className="text-warning">{say.invalid}</span>
                )}
              </button>
              {active && actions && <div className="flex flex-wrap gap-2 px-3 pb-3">{actions(leg)}</div>}
            </div>
          </Fragment>
        );
      })}
    </Panel>
  );
}
