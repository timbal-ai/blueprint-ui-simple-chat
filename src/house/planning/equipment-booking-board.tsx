import { useBlockFilters } from "@/house/list/use-block-filters";
import { useLayoutEffect, useRef, useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Select } from "@/house/controls/select";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { addDays, longDay, num } from "@/house/format";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { Box } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { ResourceTimeline, type TimelineRow } from "@/house/time/resource-timeline";
import { Button } from "@/stacks/ui/button";
import { confirmWrite } from "./capacity";
import { PlanningFrame } from "./planning-frame";
import { commonStart, range, type Reservation } from "./roster";
import "@/styles/equipment-booking-board.css";
export type { Reservation } from "./roster";
export interface BookingFilters { start: number; end: number; need: number }
export interface EquipmentBookingBoardProps {
  /** Each booking bar opens its reservation. */
  rowHref?: (row: Reservation) => string;
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Keep the requested window and duration in the address. */
  filters?: BookingFilters;
  /** Receive the updated view for Back. */
  onFiltersChange?: (next: BookingFilters) => void;
  label: string;
  date: string;
  request: string;
  items: readonly TimelineRow[];
  bookings: readonly Reservation[];
  /** Whole hours on the site's clock. */
  from: number;
  to: number;
  initialStart: number;
  initialEnd: number;
  onReserve: (start: number, end: number, items: string[]) => void | Promise<void>;
}
export function EquipmentBookingBoard({
  label,
  date,
  rowHref, page, filters, onFiltersChange,
  request,
  items,
  bookings,
  from,
  to,
  initialStart,
  initialEnd,
  onReserve,
}: EquipmentBookingBoardProps) {
  const { kit: t, loop, team } = words.work.planning;
  const [{ start, end, need }, update] = useBlockFilters({ start: initialStart, end: initialEnd, need: 1 }, filters, onFiltersChange);
  const [done, setDone] = useState(false);
  const relevant = bookings.filter((b) => items.some((i) => i.id === b.item));
  const clashes = relevant.filter((r) => r.start < end && r.end > start);
  const suggestion = commonStart(relevant, start, to, need) ?? commonStart(relevant, from, to, need);
  const invalid = !items.length || !!clashes.length || end - start < need || start < from || end > to;
  const options = Array.from({ length: to - from + 1 }, (_, i) => ({
    value: String(from + i),
    label: `${num(from + i)}:00`,
  }));
  const window = range(start, end);
  const strip = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const frame = strip.current;
    const track = frame?.querySelector<HTMLElement>("[data-timeline-track]");
    if (!frame || !track || to <= from) return;
    const center = () => {
      const name = frame.scrollWidth - track.clientWidth;
      const midpoint = ((start + end) / 2 - from) / (to - from);
      frame.scrollLeft = midpoint * track.clientWidth - (frame.clientWidth - name) / 2;
    };
    const observer = new ResizeObserver(center);
    observer.observe(frame);
    center();
    return () => observer.disconnect();
  }, [start, end, from, to]);
  const change = (a: number, b: number) => {
    update({ start: a, end: b });
    setDone(false);
  };
  return (
    <PlanningFrame
      page={page}
      label={label}
      icon={<Box />}
      attention={!done && invalid}
      detail={longDay(date)}
      status={
        done
          ? t.booked
          : clashes.length
            ? `${t.clash} · ${items.find((i) => i.id === clashes[0].item)?.label}`
            : invalid
              ? t.short
              : t.clear
      }
    >
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-sunken p-4">
        <div className="mr-auto">
          <h4 className="text-title font-medium">{request}</h4>
          <p className="mt-1 text-xs text-ink-secondary">{items.map((i) => `${i.label} · ${i.id}`).join(" + ")}</p>
          {items.length > 1 && (
            <p className="mt-1 text-xs text-ink-secondary">{words.work.planning.calendar.together}</p>
          )}
        </div>
        <div className="space-y-1 text-xs">
          {t.need}
          <SegmentedControl
            aria-label={t.need}
            options={[1, 2].map((n) => ({ value: String(n), label: `${num(n)} h` }))}
            value={String(need)}
            onValueChange={(v) => {
              update({ need: Number(v) });
              setDone(false);
            }}
          />
        </div>
        <div className="w-24 space-y-1 text-xs">
          {loop.start}
          <Select
            aria-label={loop.start}
            value={String(start)}
            options={options.slice(0, -1)}
            onValueChange={(v) => change(+v, Math.max(+v + 1, end))}
          />
        </div>
        <div className="w-24 space-y-1 text-xs">
          {t.end}
          <Select
            aria-label={t.end}
            value={String(end)}
            options={options.filter((o) => +o.value > start)}
            onValueChange={(v) => change(start, +v)}
          />
        </div>
      </div>
      <SideScroll ref={strip} aria-label={label}>
        <ResourceTimeline
          className="equipment-hours"
          label={label}
          rowsLabel={t.window}
          rows={items}
          recordHref={rowHref ? (bar) => rowHref(relevant[Number(bar.id)]) : undefined}
          from={date}
          days={to - from}
          axis={{ labels: options.map((o) => o.label), selection: { index: start - from, length: end - start } }}
          items={relevant.map((r, i) => ({
            id: String(i),
            row: r.item,
            start: addDays(date, r.start - from),
            end: addDays(date, r.end - from - 1),
            label: r.title,
            meta: `${range(r.start, r.end)} · ${r.owner}`,
            state: clashes.includes(r) && !done ? "busy" : "held",
          }))}
          states={{
            busy: { look: "outline", label: t.clash, hue: "var(--ink)" },
            held: { look: "soft", label: t.booked, hue: "var(--ink-secondary)" },
          }}
        />
      </SideScroll>
      <footer className="flex flex-wrap items-end justify-between gap-3 border-t border-hairline pt-4">
        <div className="space-y-1 text-xs">
          <p className="mb-2 flex flex-wrap items-baseline gap-2 text-body text-ink-secondary">
            {t.window}{" "}
            <span className="text-figure font-medium text-ink tabular-nums">
              {num(start)}:00 – {num(end)}:00
            </span>{" "}
            · {num(end - start)} h
          </p>
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center gap-2">
              <span className="w-36">
                <span className="text-sm font-medium">{item.label}</span> ·{" "}
                <span className="text-ink-secondary">{item.id}</span>
              </span>
              <StatusBadge tone={!done && clashes.some((r) => r.item === item.id) ? "warning" : "neutral"}>
                {done
                  ? t.booked
                  : clashes
                      .filter((r) => r.item === item.id)
                      .map((r) => `${t.clash} ${range(r.start, r.end)} · ${r.owner}`)
                      .join(", ") || team.free}
              </StatusBadge>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={suggestion === undefined || (!invalid && suggestion === start && end - start === need)}
            onClick={() => {
              if (suggestion !== undefined) change(suggestion, suggestion + need);
            }}
          >
            {suggestion === undefined ? t.none : t.find}
          </Button>
          <ConfirmButton
            key={window}
            title={`${request} · ${window}?`}
            act={t.reserve}
            label={`${t.reserve} · ${window}`}
            disabled={done || invalid}
            onConfirm={() =>
              confirmWrite(async () => {
                await onReserve(
                  start,
                  end,
                  items.map((i) => i.id),
                );
                setDone(true);
              })
            }
          />
        </div>
      </footer>
    </PlanningFrame>
  );
}
