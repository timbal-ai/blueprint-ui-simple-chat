import { useState } from "react";

import { addDays, calendarDay, day, num, today as todayOf } from "@/house/format";
import { Plus } from "@/house/icons";
import { SideScroll } from "@/house/layout/side-scroll";
import { CalendarBar, type CalendarBarView } from "@/house/time/calendar-bar";
import { formatPeriod } from "@/house/time/period";
import { useCalendarKeys } from "@/house/time/use-calendar-keys";
import { Button } from "@/stacks/ui/button";
import { ResourceTimeline, type TimelineItem, type TimelineRow, type TimelineState } from "@/house/time/resource-timeline";
import { toast } from "@/house/controls/toast";

type View = "14" | "28";

const VIEWS: CalendarBarView<View>[] = [
  { value: "14", label: "2 weeks" },
  { value: "28", label: "4 weeks" },
];

const STATES: Record<string, TimelineState> = {
  away: { label: "Away", look: "solid" },
  approved: { label: "Approved", look: "soft", hue: "var(--tone-success-mark)" },
  waiting: { label: "Waiting for approval", look: "outline", hue: "var(--tone-warning-mark)" },
};

const PEOPLE: TimelineRow[] = [
  { id: "mara", label: "Mara Lind", meta: "Support" },
  { id: "tomas", label: "Tomas Reyes", meta: "Support" },
  { id: "ines", label: "Ines Vidal", meta: "Operations" },
  { id: "jun", label: "Jun Park", meta: "Operations" },
];

const TODAY = todayOf();
const mondayOf = (iso: string) => addDays(iso, -((calendarDay(iso).getUTCDay() + 6) % 7));

/** Time off around today: one person away now, the rest approved or waiting in the weeks ahead. */
function timeOff(around: string): TimelineItem[] {
  const at = (offset: number) => addDays(around, offset);
  return [
    { id: "a1", row: "mara", start: at(-2), end: at(1), label: "Holiday", state: "away" },
    { id: "a2", row: "mara", start: at(18), end: at(22), label: "Holiday", state: "approved" },
    { id: "a3", row: "tomas", start: at(6), end: at(7), label: "Moving day", state: "waiting" },
    { id: "a4", row: "ines", start: at(9), end: at(13), label: "Holiday", state: "approved" },
    { id: "a5", row: "jun", start: at(-12), end: at(-9), label: "Holiday", state: "approved" },
    { id: "a6", row: "jun", start: at(25), end: at(26), label: "Course", state: "waiting" },
  ];
}

/**
 * The bar above a team's time off: Today (disabled while today is on screen),
 * previous and next by one whole window, the period in words with who is away
 * in it, the two-week / four-week switch and the calendar's own button, which
 * asks for a day and says so. PageUp, PageDown and T move the calendar from
 * anywhere inside it.
 */
export default function CalendarBarSample() {
  const [view, setView] = useState<View>("14");
  const [from, setFrom] = useState(() => mondayOf(TODAY));
  const [items, setItems] = useState(() => timeOff(TODAY));
  const [selected, setSelected] = useState<string | null>(null);

  const days = Number(view);
  const to = addDays(from, days - 1);
  const away = new Set(items.filter((item) => item.start <= to && item.end >= from).map((item) => item.row)).size;

  const move = {
    onPrevious: () => setFrom(addDays(from, -days)),
    onNext: () => setFrom(addDays(from, days)),
    onToday: () => setFrom(mondayOf(TODAY)),
  };
  const onKeyDown = useCalendarKeys(move);

  function askForDay() {
    const date = from <= TODAY && TODAY <= to ? addDays(TODAY, 3) : addDays(from, 3);
    setItems([...items, { id: `asked-${items.length}`, row: "jun", start: date, end: date, label: "Day off", state: "waiting" }]);
    toast(`Day off asked for ${day(date)}`, { description: "Jun Park, waiting for approval" });
  }

  return (
    <section aria-label="Time off" onKeyDown={onKeyDown} className="flex w-full flex-col gap-3">
      <CalendarBar
        label="Time off calendar"
        period={formatPeriod({ from, to }, TODAY)}
        canToday={!(from <= TODAY && TODAY <= to)}
        meta={away === 0 ? "Nobody away" : `${num(away)} away`}
        views={VIEWS}
        view={view}
        onViewChange={setView}
        actions={
          <Button variant="secondary" size="sm" leadingIcon={<Plus />} onClick={askForDay}>
            Day off
          </Button>
        }
        {...move}
      />
      {/* Four weeks on days are wide by nature: they move sideways inside their frame, fading at its edge (R13). */}
      <SideScroll aria-label="Who is away">
        {/* A day is read at 40 px at the least, after the people's column: past the frame it scrolls. */}
        <div style={{ minWidth: days * 40 + 180 }}>
          <ResourceTimeline
            label="Who is away"
            rowsLabel="Person"
            rows={PEOPLE}
            items={items}
            states={STATES}
            from={from}
            days={days}
            now={`${TODAY}T09:00`}
            selectedId={selected}
            onSelect={(item) => setSelected(item.id === selected ? null : item.id)}
            className="max-w-none!"
          />
        </div>
      </SideScroll>
    </section>
  );
}
