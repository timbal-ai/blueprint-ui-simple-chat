import { addDays, num, today } from "@/house/format";
import { PageState } from "@/house/layout/page-state";
import { SideScroll } from "@/house/layout/side-scroll";
import { CalendarBar, type CalendarBarView } from "@/house/time/calendar-bar";
import { formatPeriod } from "@/house/time/period";
import { useCalendarKeys } from "@/house/time/use-calendar-keys";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn, useRecordClick } from "@/lib/list-return";
import { urlText, useUrlState } from "@/lib/use-url-state";
import { PageFill } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { ResourceTimeline } from "@/house/time/resource-timeline";

import { mondayOf } from "./cover-data";
import { ENGINEER_ROWS, fromParam, spanFromParam, VISIT_STATES, visitPath, type Visit, type VisitsSpan } from "./visits-data";

const VIEWS: CalendarBarView<VisitsSpan>[] = [
  { value: "14", label: "2 weeks" },
  { value: "28", label: "4 weeks" },
];
const SCHEMA = { view: urlText("view"), from: urlText("from") };
const DEFAULTS = { view: "", from: "" };

/**
 * The shelf's timeline screen: people as rows and their visits as bars on
 * days, under the bar that moves the calendar. The span and the first day are
 * in the address; a visit opens its own page.
 *
 * @job Plan the engineers' visits.
 * @see Who is on site today, on the now line.
 * @act Open a visit.
 */
export default function VisitsScreen() {
  const visits = useApiQuery<Visit[]>("/api/gallery/visits");
  const open = useRecordClick();
  const { state, setState } = useUrlState(SCHEMA, DEFAULTS);
  useListReturn();
  const now = today();
  const view = spanFromParam(state.view);
  const from = fromParam(state.from || null);

  const days = Number(view);
  const to = addDays(from, days - 1);
  const move = {
    onPrevious: () => setState({ ...state, from: addDays(from, -days) }),
    onNext: () => setState({ ...state, from: addDays(from, days) }),
    onToday: () => setState({ ...state, from: mondayOf(now) }),
  };
  const onKeyDown = useCalendarKeys(move);
  const onSite = (visits.data ?? []).filter((visit) => visit.state === "on-site").length;

  return (
    <PageFill width="full">
      <ScreenHeader description={onSite ? `${num(onSite)} on site` : undefined} />
      <PageState query={visits} skeleton="page" empty={{ title: "No visits planned" }} isEmpty={(rows) => rows.length === 0}>
        {(rows) => (
          <section aria-label="Visits" onKeyDown={onKeyDown} className="flex min-h-0 flex-col gap-3">
            <CalendarBar
              label="Visits calendar"
              period={formatPeriod({ from, to }, now)}
              canToday={!(from <= now && now <= to)}
              views={VIEWS}
              view={view}
              onViewChange={(next) => setState({ ...state, view: next })}
              {...move}
            />
            {/* Days are wide by nature: past the frame they move sideways inside it, fading at its edge (R13). */}
            <SideScroll aria-label="Visits by engineer">
              <div style={{ minWidth: days * 40 + 180 }}>
                <ResourceTimeline
                  label="Visits by engineer"
                  rowsLabel="Engineer"
                  rows={ENGINEER_ROWS}
                  items={rows.map((visit) => ({ id: visit.id, row: visit.engineer, start: visit.start, end: visit.end, label: visit.job, meta: visit.site, state: visit.state }))}
                  states={VISIT_STATES}
                  from={from}
                  days={days}
                  now={`${now}T09:00`}
                  itemHref={visitPath}
                  onNavigate={open}
                  className="max-w-none!"
                />
              </div>
            </SideScroll>
          </section>
        )}
      </PageState>
    </PageFill>
  );
}
