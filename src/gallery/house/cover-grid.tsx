import { useMemo, useState } from "react";

import { addDays, num } from "@/house/format";
import { CalendarBar } from "@/house/time/calendar-bar";
import { CoverGrid } from "@/house/time/cover-grid";
import { formatPeriod } from "@/house/time/period";
import { useCalendarKeys } from "@/house/time/use-calendar-keys";

import { ROWS, SITES, TODAY, WEEK_START, weekCells } from "./cover-grid-data";

type Span = "7" | "14";
const SPANS = [
  { value: "7", label: "Week" },
  { value: "14", label: "2 weeks" },
] as const;

/**
 * A week of cover at two depots, as a page holds it: `CalendarBar` over the
 * grid, the gaps as tiles that say what is missing. To open a slot's own
 * page, pass `onOpen` and preserve the calendar's dates in the address.
 * The bar's meta is the one live value (how many slots are short); two weeks
 * run past the width and move sideways in their own frame.
 */
export default function CoverGridSample() {
  const [start, setStart] = useState(WEEK_START);
  const [span, setSpan] = useState<Span>("7");
  const days = Number(span);
  const end = addDays(start, days - 1);
  const period = formatPeriod({ from: start, to: end }, TODAY);
  const cells = useMemo(() => weekCells(start, days), [start, days]);
  const columns = useMemo(() => Array.from({ length: days }, (_, d) => ({ id: addDays(start, d), date: addDays(start, d) })), [start, days]);

  const move = { onPrevious: () => setStart(addDays(start, -days)), onNext: () => setStart(addDays(start, days)), onToday: () => setStart(WEEK_START) };
  const onKeyDown = useCalendarKeys(move);
  const short = cells.filter((cell) => (cell.have ?? 0) < (cell.need ?? 0)).length;

  return (
    <section aria-label="Cover" onKeyDown={onKeyDown} className="flex flex-col gap-3">
      <CalendarBar
        label="Cover calendar"
        period={period}
        views={SPANS}
        view={span}
        onViewChange={setSpan}
        canToday={TODAY < start || TODAY > end}
        meta={short > 0 ? `${num(short)} short` : undefined}
        {...move}
      />
      <CoverGrid label={`Cover for ${period}`} columns={columns} rows={ROWS} groups={SITES} cells={cells} today={TODAY} />
    </section>
  );
}
