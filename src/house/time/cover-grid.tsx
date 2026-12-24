import { Fragment, useMemo, type KeyboardEvent } from "react";

import { STATES, type StateId } from "@/app/states";
import { dayMonthYear, longDay, num, today as todayIso, weekday } from "@/house/format";
import { SideScroll } from "@/house/layout/side-scroll";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { humanize, type StateDef } from "@/house/state/define";
import { RecordLink } from "@/lib/record-link";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";

import { coveredBy, coverKey, coverSections, gapOf, type CoverCell, type CoverColumn, type CoverGap, type CoverGroup, type CoverRow } from "./cover-grid-model";

export type { CoverCell, CoverColumn, CoverGroup, CoverRow } from "./cover-grid-model";

export interface CoverGridProps {
  /** What the grid holds, for assistive tech: "Cover for the week of 21 Dec". */
  label: string;
  columns: CoverColumn[];
  rows: CoverRow[];
  /** Link a row name without changing its cells. */
  rowHref?: (row: CoverRow) => string | undefined;
  cells: CoverCell[];
  groups?: CoverGroup[];
  /** YYYY-MM-DD: its column is marked, and expiries count from it. */
  today?: string;
  /** Days ahead that count as near to expiring. */
  soon?: number;
  /** Link to a slot’s own page. `onOpen` stays available for inline choices. */
  cellHref?: (cell: CoverCell) => string;
  /** The selected cell. */
  selected?: { row: string; column: string } | null;
  /** A cell is a button when this is given: link to the slot's own route or select it. */
  onOpen?: (cell: CoverCell) => void;
  className?: string;
}

const columnWords = (column: CoverColumn) => (column.date ? `${weekday(column.date)} ${num(Number(column.date.slice(8, 10)))}` : (column.label ?? column.id));
const columnLong = (column: CoverColumn) => (column.date ? longDay(column.date) : (column.label ?? column.id));

/** What a gap says on its tile: a word, then a quieter line. */
function gapWords(gap: CoverGap): { head: string; said: string; line?: string } {
  switch (gap.kind) {
    case "nobody":
      return { head: words.cover.nobody, said: words.cover.nobody };
    case "short":
      return { head: words.cover.short(num(gap.missing)), said: words.cover.short(num(gap.missing)) };
    case "missing":
      return { head: words.cover.missing, said: words.cover.missing };
    case "expired":
      return { head: words.cover.expired, said: `${words.cover.expired}, ${dayMonthYear(gap.date)}`, line: dayMonthYear(gap.date) };
    case "expiring":
      return { head: words.cover.expiresIn(num(gap.days), gap.days), said: words.cover.expiresIn(num(gap.days), gap.days), line: dayMonthYear(gap.date) };
  }
}

/** A product state, as a key of `src/app/states.ts` or written out: its word and tone. */
function stateOf(state: string | StateDef) {
  if (typeof state !== "string") return { label: state.label, tone: state.tone };
  const known = Object.hasOwn(STATES, state) ? STATES[state as StateId] : undefined;
  return { label: known?.label ?? humanize(state), tone: known?.tone ?? "neutral" };
}

/**
 * Who or what covers each slot, column by column: a row per slot to fill (a
 * shift, a post, a person, a unit), a column per day, or per kind of
 * certificate for a matrix of who holds what. A covered cell is plain text
 * (who is in it, or until when it is valid); a gap is a tile in its tone that
 * says what is missing ("Nobody", "1 short", "Expired", "In 12 days"), so the
 * eye lands on the gaps. A product state shows only where the page passes
 * one. A record opens on its own page (`cellHref`); the arrow keys move between cells.
 * It is the page's object, so it has no card: put `CalendarBar` above
 * date columns, and open a slot's record on its own route.
 *
 * Up to seven columns share the width; more (two weeks, a month) move sideways
 * with the row names held at the left, as a week does while the docked copilot
 * covers its last days. Where the page is narrower than a week needs (a phone)
 * it becomes the columns in order, each with its rows.
 *
 * @avoid People against their hours with open shifts to claim: that is
 *   `shift-schedule`. Ranges of leave on a timeline: `resource-timeline`.
 */
export function CoverGrid({ label, columns, rows, cells, groups, today = todayIso(), soon = 30, selected, rowHref, cellHref, onOpen, className }: CoverGridProps) {
  const byKey = useMemo(() => new Map(cells.map((cell) => [coverKey(cell.row, cell.column), cell])), [cells]);
  const sections = useMemo(() => coverSections(rows, groups), [rows, groups]);
  const order = useMemo(() => new Map(sections.flatMap((section) => section.rows).map((row, index) => [row.id, index])), [sections]);
  const wide = columns.length > 7;
  if (!order.size || !columns.length) return null;

  const cellOf = (row: CoverRow, column: CoverColumn, at?: { r: number; c: number }) => (
    <CoverCellView
      key={column.id}
      row={row}
      column={column}
      cell={byKey.get(coverKey(row.id, column.id))}
      today={today}
      soon={soon}
      selected={selected?.row === row.id && selected.column === column.id}
      href={byKey.get(coverKey(row.id, column.id))?.readOnly ? undefined : cellHref}
      onOpen={byKey.get(coverKey(row.id, column.id))?.readOnly ? undefined : onOpen}
      at={at}
    />
  );
  const sticky = wide ? "sticky left-0 z-10 bg-background" : "group-data-held/cover:sticky group-data-held/cover:left-0 group-data-held/cover:z-10 group-data-held/cover:bg-background";

  return (
    <SideScroll className={cn("group/cover", className)}>
      <div className="@container/cover">
        <div className="hidden @2xl/cover:block">
          <div
            role="grid"
            aria-label={label}
            onKeyDown={(event) => moveFocus(event, order.size, columns.length)}
            className={cn("grid", wide && "min-w-min pb-1")}
            style={{ gridTemplateColumns: `minmax(7.5rem, 11rem) repeat(${columns.length}, minmax(${wide ? "5.5rem" : "0"}, 1fr))` }}
          >
            <div role="row" className="contents">
              <span role="columnheader" className={cn(sticky, "border-b border-hairline")} />
              {columns.map((column) => {
                const isToday = column.date !== undefined && column.date === today;
                return (
                  <span
                    key={column.id}
                    role="columnheader"
                    aria-label={columnLong(column)}
                    aria-current={isToday ? "date" : undefined}
                    className={cn(
                      "self-end border-b border-l border-hairline px-2.5 pb-1.5 text-xs text-ink-secondary first-letter:uppercase",
                      column.date ? "truncate" : "line-clamp-2 break-words",
                      isToday && "font-medium text-brand-ink",
                    )}
                  >
                    {column.staffing && column.date ? <>{weekday(column.date)} <span className="text-body font-medium text-ink">{num(Number(column.date.slice(-2)))}</span></> : columnWords(column)}
                    {column.staffing && (
                      <span className="mt-1 flex items-center gap-1 tabular-nums">
                        <span aria-hidden className="flex min-w-0 gap-0.5 overflow-hidden">
                          {Array.from({ length: Math.min(6, column.staffing.total) }, (_, i) => (
                            <span key={i} className={cn("size-1 rounded-full", i < column.staffing!.filled ? "bg-ink-secondary" : "bg-dash")} />
                          ))}
                        </span>
                        {num(column.staffing.filled)}/{num(column.staffing.total)}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
            {sections.map((section) => (
              <Fragment key={section.group?.id ?? "rows"}>
                {section.group ? (
                  <div role="row" className="contents">
                    <span role="rowheader" className="col-span-full border-b border-hairline pt-4 pb-1.5 text-xs font-medium text-ink-secondary">
                      <span className="sticky left-0 inline-block">{section.group.label}</span>
                    </span>
                  </div>
                ) : null}
                {section.rows.map((row) => (
                  <div key={row.id} role="row" className="contents">
                    <RowHead row={row} href={rowHref?.(row)} grid className={cn(sticky, "border-b border-hairline py-1.5")} />
                    {columns.map((column, c) => cellOf(row, column, { r: order.get(row.id)!, c }))}
                  </div>
                ))}
              </Fragment>
            ))}
          </div>
        </div>

        <div aria-label={label} role="group" className="flex flex-col gap-5 @2xl/cover:hidden">
          {columns.map((column) => {
            const isToday = column.date !== undefined && column.date === today;
            return (
              <section key={column.id} aria-label={columnLong(column)} className="flex flex-col">
                <h3 aria-current={isToday ? "date" : undefined} className={cn("pb-1.5 text-xs font-medium text-ink-secondary first-letter:uppercase", isToday && "text-brand-ink")}>
                  {columnLong(column)}
                </h3>
                <div className="flex flex-col divide-y divide-hairline border-t border-hairline">
                  {sections.map((section) => (
                    <Fragment key={section.group?.id ?? "rows"}>
                      {section.group ? <span className="pt-2 pb-1 text-xs text-ink-tertiary">{section.group.label}</span> : null}
                      {section.rows.map((row) => (
                        <div key={row.id} className="grid grid-cols-2 items-stretch gap-2 py-1">
                          <RowHead row={row} href={rowHref?.(row)} />
                          {cellOf(row, column)}
                        </div>
                      ))}
                    </Fragment>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </SideScroll>
  );
}

function RowHead({ row, grid, className, href }: { href?: string; row: CoverRow; grid?: boolean; className?: string }) {
  return (
    <span role={grid ? "rowheader" : undefined} className={cn("flex min-w-0 items-center gap-2 pr-2", className)}>
      {row.person ? <Avatar name={row.label} size="xs" /> : null}
      <span className="flex min-w-0 flex-col">
        {href ? <RecordLink to={href} className="block truncate text-sm font-medium text-ink hover:underline">{row.label}</RecordLink> : <Truncated text={row.label} className={cn("text-sm text-ink",row.workload && "font-medium")} />}
        {row.workload && (
          <span aria-hidden className="my-0.5 h-1 w-full overflow-hidden rounded-full bg-fill">
            <span className="block h-full rounded-full bg-ink-secondary" style={{ width: `${Math.min(100, 100 * row.workload.hours / Math.max(1, row.workload.target))}%` }} />
          </span>
        )}
        {row.detail ? <Truncated text={row.detail} className="text-xs text-ink-tertiary tabular-nums" /> : null}
      </span>
    </span>
  );
}

function CoverCellView({
  row,
  column,
  cell,
  today,
  soon,
  selected,
  href,
  onOpen,
  at,
}: {
  row: CoverRow;
  column: CoverColumn;
  cell?: CoverCell;
  today: string;
  soon: number;
  selected: boolean;
  href?: (cell: CoverCell) => string;
  onOpen?: (cell: CoverCell) => void;
  at?: { r: number; c: number };
}) {
  const edge = at ? "border-b border-l border-hairline" : undefined;
  if (!cell) {
    return (
      <span role={at ? "gridcell" : "group"} aria-label={`${row.label}, ${columnLong(column)}: ${words.cover.notNeeded}`} className={cn("grid min-h-11 place-items-center text-xs text-ink-tertiary @2xl/cover:min-h-14", edge)}>
        <span aria-hidden>—</span>
      </span>
    );
  }

  const gap = gapOf(cell, today, soon);
  const state = cell.state === undefined ? undefined : stateOf(cell.state);
  const said = gap ? gapWords(gap) : undefined;
  const names = cell.people && cell.people.length > 0 ? cell.people.join(", ") : undefined;
  const quietDate = !gap && cell.expires ? dayMonthYear(cell.expires) : undefined;
  const tile = gap !== null || state !== undefined;
  const tone = gap?.tone ?? state?.tone;
  // A tile says what is missing (or the product's state) and then who; a covered cell says who, under its own line if it has one.
  const count = cell.need !== undefined ? words.cover.of(num(coveredBy(cell)), num(cell.need)) : undefined;
  const head = tile ? (said?.head ?? state?.label) : (cell.text ?? quietDate ?? (names ? undefined : count));
  const line = tile ? (said?.line ?? names ?? cell.text) : head ? names : undefined;
  const aria = [row.label, columnLong(column), said?.said ?? state?.label, count, quietDate ? words.cover.until(quietDate) : undefined, cell.text, names, cell.warning]
    .filter(Boolean)
    .join(", ");

  const body = (
    <>
      {cell.warning ? <span className="flex items-center gap-1 font-medium"><span aria-hidden className="size-2 shrink-0 rounded-full bg-warning-fill" />{head}</span> : head ? <Truncated text={head} className={cn(tile && "font-medium")} /> : null}
      {line ? <Truncated text={line} className={cn(!tile && "text-ink-secondary")} /> : null}
      {!head && names ? <span className="min-w-0 wrap-anywhere text-pretty">{names}</span> : null}
    </>
  );

  const shape = cn(
    "flex min-h-11 w-full min-w-0 flex-col justify-center gap-0.5 rounded-lg px-2 py-1.5 text-left text-xs outline-none focus-visible:shadow-(--shadow-focus) @2xl/cover:min-h-14",
    tile ? cn("raised", cell.planned && "raised-planned") : "text-ink",
    !tile && (href || onOpen) && "transition-colors hover:bg-fill-hover",
    selected && (tile ? "ring-2 ring-ink" : "bg-fill-selected hover:bg-fill-selected"),
  );
  const hooks = at ? { "data-cover-cell": "", "data-r": at.r, "data-c": at.c } : {};

  return (
    <span role={at ? "gridcell" : "group"} aria-label={href || onOpen ? undefined : aria} className={cn("flex min-w-0 p-0.5", edge)}>
      {href ? (
        <RecordLink to={href(cell)} data-tone={tile ? tone : undefined} aria-label={aria} className={shape} {...hooks}>
          {body}
        </RecordLink>
      ) : onOpen ? (
        <button type="button" data-tone={tile ? tone : undefined} onClick={() => onOpen(cell)} aria-pressed={selected} aria-label={aria} className={shape} {...hooks}>
          {body}
        </button>
      ) : (
        <span data-tone={tile ? tone : undefined} className={shape} style={cell.hatched ? {backgroundImage:"repeating-linear-gradient(135deg, var(--hairline) 0 1px, transparent 1px 5px)"} : undefined}>
          {body}
        </span>
      )}
    </span>
  );
}

const STEP: Record<string, [number, number]> = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };

/** The arrow keys move between the cells that can be opened, skipping the ones that are not needed. */
function moveFocus(event: KeyboardEvent<HTMLDivElement>, rows: number, columns: number) {
  const step = STEP[event.key];
  const from = (event.target as HTMLElement).closest<HTMLElement>("[data-cover-cell]");
  if (!step || !from) return;
  const grid = event.currentTarget;
  let r = Number(from.dataset.r);
  let c = Number(from.dataset.c);
  while (true) {
    r += step[0];
    c += step[1];
    if (r < 0 || c < 0 || r >= rows || c >= columns) return;
    const next = grid.querySelector<HTMLElement>(`[data-cover-cell][data-r="${r}"][data-c="${c}"]`);
    if (next) {
      event.preventDefault();
      next.focus();
      next.scrollIntoView({ block: "nearest", inline: "nearest" });
      return;
    }
  }
}
