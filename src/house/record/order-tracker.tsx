import { useId, useState } from "react";

import { num } from "@/house/format";
import { Check, CopySheets, FieldChevron, Tick, Truck } from "@/house/icons";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";

import { useTrackingCopy } from "./order-tracker-copy";
import "@/styles/order-tracker.css";

/** One scan of the parcel: what happened, where and when. */
export interface ParcelScan {
  id: string;
  time: string;
  title: string;
  location?: string;
}

/** A point of the journey; its hour appears once the parcel has reached it. */
export type Milestone = Pick<ParcelScan, "id"> & { label: string; time?: string };

export interface OrderTrackerProps {
  label: string;
  eta: string;
  steps: readonly Milestone[];
  /** Zero-based index of the current milestone. */
  step: number;
  carrier?: { name: string; tracking?: string };
  events?: readonly ParcelScan[];
  logLabel?: string;
  className?: string;
}

function TrackingCopy({ value }: { value: string }) {
  const { result, copy } = useTrackingCopy(value);
  const say = words.tracking;
  const copied = result === "copied";
  return (
    <>
      <button type="button" onClick={copy} aria-label={copied ? say.copied : say.copy}
        className="tracking-copy grid size-8 shrink-0 place-items-center rounded-full text-ink-secondary hover:text-ink">
        {copied ? <Check aria-hidden className="size-4 text-ink" /> : <CopySheets aria-hidden />}
      </button>
      <span className="sr-only" role="status">{copied ? say.copied : result === "failed" ? say.copyFailed : null}</span>
    </>
  );
}

function HistoryList({ label, events }: { label: string; events: readonly ParcelScan[] }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="mt-3">
      <button type="button" className="tracking-disclosure -mx-2 flex h-9 items-center gap-2 px-2 font-medium"
        aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
        <span className="truncate">{label}</span>
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-(--muted) px-1.5 text-xs text-ink-secondary tabular-nums">{num(events.length)}</span>
        <FieldChevron aria-hidden className={cn("ml-auto shrink-0 text-ink-secondary", expanded && "rotate-180")} />
      </button>
      <ol id={id} hidden={!expanded} className="tracking-events pt-2 pb-1 pl-5">
        {events.map((event) => (
          <li key={event.id} className="relative wrap-anywhere not-last:pb-3">
            <p>{event.title}</p>
            <p className="text-xs text-ink-secondary tabular-nums">{[event.time, event.location].filter(Boolean).join(" · ")}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Time strings are supplied by the record. A scheduled arrival time is
 * not proof of delivery, so it only appears when that step is reached. */
export function OrderTracker({ label, eta, steps, step, carrier, events, logLabel, className }: OrderTrackerProps) {
  if (!steps.length) return null;
  const active = Number.isFinite(step) ? Math.min(steps.length - 1, Math.max(0, Math.trunc(step))) : 0;
  const finished = active === steps.length - 1;
  const say = words.tracking;
  return (
    <div className={cn("order-tracker w-full min-w-0 rounded-2xl bg-card p-5 text-body text-ink shadow-(--shadow-surface)", className)}>
      <div className="tracking-heading flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-ink-secondary"><Truncated text={label} /></p>
          <p className="tracking-eta mt-0.5 font-medium wrap-anywhere">{eta}</p>
        </div>
        <span className={cn("mt-0.5 inline-flex h-6 max-w-full shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-medium",
          finished ? "bg-(--tone-success-chip) text-(--tone-success-chip-on)" : "bg-(--muted)")}>
          {finished && <Tick aria-hidden className="size-3.5 shrink-0" />}
          <span className="truncate">{steps[active].label}</span>
        </span>
      </div>
      <ol className="tracking-milestones mt-5 grid text-center text-xs" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((item, index) => {
          const current = index === active;
          const reached = index <= active;
          const status = current ? say.current : reached ? say.done : say.upcoming;
          return (
            <li key={item.id} aria-current={current ? "step" : undefined} data-passed={index < active || undefined}
              className="relative grid min-w-0 justify-items-center px-0.5">
              <span className="tracking-pin" aria-hidden data-finished={current && finished || undefined}>
                {current && finished && <Tick className="size-2.5 text-card" strokeWidth={2} />}
              </span>
              <span className={cn("mt-2.5 self-end font-medium", !reached && "text-ink-secondary")}>
                {item.label}<span className="sr-only">, {status}</span>
              </span>
              {reached && item.time && (
                <span className="mt-0.5 min-w-0 max-w-full text-ink-tertiary tabular-nums">
                  <Truncated text={item.time} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {carrier && (
        <div className="tracking-carrier mt-4 flex items-center gap-3 bg-surface-sunken px-3 py-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-(--radius) bg-card shadow-(--shadow-control)">
            <Truck aria-hidden strokeWidth={1} className="size-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium"><Truncated text={carrier.name} /></p>
            {carrier.tracking && <p className="text-xs text-ink-secondary tabular-nums"><Truncated text={carrier.tracking} /></p>}
          </div>
          {carrier.tracking && <TrackingCopy key={carrier.tracking} value={carrier.tracking} />}
        </div>
      )}
      {!!events?.length && <HistoryList label={logLabel ?? say.updates} events={events} />}
    </div>
  );
}
