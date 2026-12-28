import { RecordLink } from "@/lib/record-link";
import { useRef, type CSSProperties, type KeyboardEvent, type MouseEventHandler } from "react";

import { addDays, calendarDay, num, today as todayOf, weekday } from "@/house/format";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";
import "@/styles/resource-timeline.css";

import { formatPeriod } from "./period";
import { monthWord, nowShare, placeItems, type PlacedItem, type TimelineItem, type TimelineRow, type TimelineState } from "./timeline-model";

export type { TimelineItem, TimelineRow, TimelineState } from "./timeline-model";

export interface ResourceTimelineProps<T extends TimelineItem = TimelineItem> {
  /** What it shows: "Visits by engineer". */
  label: string;
  /** The heading of the first column: "Engineer". */
  rowsLabel: string;
  rows: readonly TimelineRow[];
  /** Link a row name while keeping its bar selectable. */
  rowHref?: (row: TimelineRow) => string;
  /** Internal record routes for bars, with list return. */
  recordHref?: (item: T) => string;
  items: readonly T[];
  states: Record<string, TimelineState>;
  /** First day on screen, and how many. */
  from: string;
  days: number;
  /** The business's clock, "2026-12-21T09:00": draws the line of now. */
  now?: string;
  /** A bar is a link to its record, */
  itemHref?: (item: T) => string;
  onNavigate?: MouseEventHandler<HTMLElement>;
  /** or a choice on this page. */
  selectedId?: string | null;
  onSelect?: (item: T) => void;
  /** Relabel equal-width columns as slots and outline a shared selection. */
  axis?: { labels: readonly string[]; selection?: { index: number; length: number } };
  className?: string;
}

/**
 * People, rooms or vehicles as rows, days as columns, and each booking a bar
 * over the days it takes. Two that share a day stack, so a clash is seen. A bar
 * that goes on past the window has that end square. The names stay put while
 * the days move sideways inside a `SideScroll`.
 *
 * It has no header of its own: `CalendarBar` goes above it, in one wrapper with
 * `useCalendarKeys`. The arrows go from bar to bar, up and down to the nearest.
 */
export function ResourceTimeline<T extends TimelineItem>({
  label, rowsLabel, rows, rowHref, recordHref, items, states, from, days, now, itemHref, onNavigate, selectedId, onSelect, className, axis,
}: ResourceTimelineProps<T>) {
  const root = useRef<HTMLElement>(null);
  const columns = Array.from({ length: days }, (_, index) => addDays(from, index));
  const today = now?.slice(0, 10) ?? todayOf();
  const line = nowShare(now, from, days);
  const placed = new Map(rows.map((row) => [row.id, placeItems(items.filter((item) => item.row === row.id), from, days)]));
  const used = new Set([...placed.values()].flat().map(({ item }) => item.state));

  function walk(event: KeyboardEvent<HTMLElement>) {
    const here = (event.target as Element).closest<HTMLElement>("[data-timeline-bar]");
    if (!here || !root.current || event.metaKey || event.ctrlKey || event.altKey) return;
    const tracks = [...root.current.querySelectorAll("[data-timeline-track]")].map((track) => [...track.querySelectorAll<HTMLElement>("[data-timeline-bar]")]);
    const at = tracks.findIndex((bars) => bars.includes(here));
    const index = tracks[at].indexOf(here);
    let next: HTMLElement | undefined;
    if (event.key === "ArrowRight") next = tracks[at][index + 1];
    else if (event.key === "ArrowLeft") next = tracks[at][index - 1];
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const others = event.key === "ArrowDown" ? tracks.slice(at + 1) : tracks.slice(0, at).reverse();
      const x = here.getBoundingClientRect().left;
      const away = (bar: HTMLElement) => Math.abs(bar.getBoundingClientRect().left - x);
      next = others.find((bars) => bars.length)?.reduce((best, bar) => (away(bar) < away(best) ? bar : best));
    } else return;
    event.preventDefault();
    next?.focus();
    next?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <section ref={root} aria-label={label} onKeyDown={walk} className={cn("timeline w-full text-ink", className)} style={{ "--timeline-days": days } as CSSProperties}>
      <div aria-hidden className="timeline-row timeline-head">
        <div className="timeline-name text-xs text-ink-secondary">{rowsLabel}</div>
        <div className="timeline-track">
          {columns.map((date, index) => axis ? <span key={date} className="timeline-day">{axis.labels[index]}</span> : (
            <span key={date} data-today={date === today || undefined} className="timeline-day">
              <span>{index === 0 || date.endsWith("-01") ? monthWord(date) : weekday(date).slice(0, 2)}</span>
              <span className="timeline-number">{num(Number(date.slice(8)))}</span>
            </span>
          ))}
        </div>
      </div>
      <ul className="relative">
        <li aria-hidden className="timeline-ground">
          <div className="timeline-track relative">
            {columns.map((date) => <span key={date} data-weekend={!axis && [0, 6].includes(calendarDay(date).getUTCDay()) || undefined} />)}
            {axis?.selection && <i className="pointer-events-none absolute inset-y-0 z-1 rounded-lg border border-brand bg-brand-tint/30" style={{left:`${100*axis.selection.index/days}%`,width:`${100*axis.selection.length/days}%`}}/>}
          </div>
          {line === null ? null : <div className="timeline-now-room"><i className="timeline-now" style={{ left: `${line * 100}%` }} /></div>}
        </li>
        {rows.map((row) => (
          <li key={row.id} className="timeline-row">
            <div className="timeline-name">
              <span className="truncate text-body font-medium">{rowHref ? <RecordLink to={rowHref(row)} className="hover:underline">{row.label}</RecordLink> : row.label}</span>
              {row.meta ? <span className="truncate text-xs text-ink-secondary">{row.meta}</span> : null}
            </div>
            <ul data-timeline-track="" aria-label={row.label} className="timeline-track timeline-bars">
              {placed.get(row.id)!.map((place) => (
                <li key={place.item.id} style={{ gridColumn: `${place.column + 1} / span ${place.span}`, gridRow: place.lane + 1 }}>
                  <Bar place={place} axis={axis?.labels} state={states[place.item.state]} today={today} record={recordHref?.(place.item)} href={itemHref?.(place.item)} onNavigate={onNavigate} picked={place.item.id === selectedId} onSelect={onSelect && (() => onSelect(place.item))} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {used.size > 0 ? (
        <ul aria-label={words.blocks.timeline.states} className="timeline-key">
          {Object.entries(states).filter(([id]) => used.has(id)).map(([id, state]) => (
            <li key={id} className="flex items-center gap-1.5">
              <i aria-hidden data-look={state.look} className="timeline-swatch" style={hueOf(state)} />
              {state.label}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

const hueOf = (state?: TimelineState) => (state?.hue ? ({ "--timeline-hue": state.hue } as CSSProperties) : undefined);

function Bar({ place, state, today, record, href, onNavigate, picked, onSelect, axis }: {
  axis?: readonly string[];
  place: PlacedItem;
  state?: TimelineState;
  today: string;
  record?: string;
  href?: string;
  onNavigate?: MouseEventHandler<HTMLElement>;
  picked: boolean;
  onSelect?: () => void;
}) {
  const { item } = place;
  const when = axis ? axis[place.column] : formatPeriod({ from: item.start, to: item.end }, today);
  const shared = {
    "data-timeline-bar": "",
    "data-look": state?.look ?? "soft",
    "data-before": place.before || undefined,
    "data-after": place.after || undefined,
    "data-room": place.room > 0 || undefined,
    "aria-label": [item.label, item.meta, when, state?.label].filter(Boolean).join(", "),
    className: "timeline-bar",
    style: hueOf(state),
  };
  const face = (
    <>
      <span className="timeline-label" style={{ "--timeline-reach": 1 + place.room / place.span } as CSSProperties}>{item.label}</span>
      {item.meta && (axis || place.span > 3) ? <span className="timeline-meta truncate">{item.meta}</span> : null}
    </>
  );
  const safeLink = safeHref(href);
  return (
    <Tooltip size="md" title={item.label} content={[item.meta, when, state?.label].filter(Boolean).join(" · ")} className="flex w-full min-w-0">
      {record ? <RecordLink {...shared} to={record}>{face}</RecordLink> : safeLink ? (
        <a {...shared} href={safeLink} onClick={onNavigate}>{face}</a>
      ) : onSelect ? (
        <button {...shared} type="button" aria-pressed={picked} onClick={onSelect}>{face}</button>
      ) : (
        <span {...shared} role="img">{face}</span>
      )}
    </Tooltip>
  );
}
