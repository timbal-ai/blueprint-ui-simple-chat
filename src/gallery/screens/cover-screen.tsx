import { useState } from "react";

import { ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { addDays, dayMonth, num, today } from "@/house/format";
import { FilterSelect } from "@/house/layout/filter-select";
import { PageState } from "@/house/layout/page-state";
import { HeaderActions } from "@/house/menu/header-actions";
import { CalendarBar } from "@/house/time/calendar-bar";
import { CoverGrid } from "@/house/time/cover-grid";
import { COVER_GRID_SKELETON } from "@/house/time/cover-grid-model";
import { useCalendarKeys } from "@/house/time/use-calendar-keys";
import { apiSend } from "@/lib/api/request";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn } from "@/lib/list-return";
import { urlChoice, urlText, useUrlState } from "@/lib/use-url-state";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { toast } from "@/house/controls/toast";

import { calendarStart, DEPOT_OPTIONS, DEPOTS, mondayOf, shiftId, shiftPath, SLOT_ROWS, type Shift } from "./cover-data";

const SCHEMA = { week: { ...urlText("week"), parse: calendarStart }, depot: urlChoice("depot", DEPOTS.map((depot) => depot.id)) };
const ALL = { value: "all", label: "All depots" };
const DEFAULTS = { week: mondayOf(today()), depot: ALL.value };

/**
 * The shelf's cover screen: a week of slots at two parcel depots, the gaps
 * the only filled cells; a slot opens its own page, with the one act that
 * fills it.
 *
 * @job Fill the week's gaps before the rota goes out.
 * @see The gaps, by day and slot.
 * @act Assign relief to a gap.
 */
export default function CoverScreen() {
  const shifts = useApiQuery<Shift[]>("/api/gallery/cover");
  const rotas = useApiQuery<{ week: string }[]>("/api/gallery/rota");
  const [publishing, setPublishing] = useState(false);
  const { state, setState } = useUrlState(SCHEMA, DEFAULTS);
  useListReturn();
  const move = {
    onPrevious: () => setState({ ...state, week: addDays(state.week, -7) }),
    onNext: () => setState({ ...state, week: addDays(state.week, 7) }),
    onToday: () => setState({ ...state, week: DEFAULTS.week }),
  };
  const onKeyDown = useCalendarKeys(move);
  const days = Array.from({ length: 7 }, (_, d) => addDays(state.week, d));
  const groups = state.depot === ALL.value ? DEPOTS : DEPOTS.filter((depot) => depot.id === state.depot);
  const published = rotas.data?.some((rota) => rota.week === state.week);
  const populated = shifts.data?.some((shift) => days.includes(shift.column));

  return (
    <PageBody width="full">
      <ScreenHeader
        description={published ? "Published" : undefined}
        actions={populated && published === false ? (
          <HeaderActions acts={[{ id: "publish", label: "Publish", primary: true, onSelect: () => setPublishing(true) }]} />
        ) : null}
      />
      <ConfirmDialog
        open={publishing}
        onClose={() => setPublishing(false)}
        title={`Publish the week of ${dayMonth(state.week)}?`}
        description="This sends the rota to both depots, including any open places."
        act="Publish"
        onConfirm={async () => {
          await apiSend("/api/gallery/rota", "POST", { week: state.week });
          rotas.refresh();
          toast.success(`Rota for ${dayMonth(state.week)} published`);
        }}
      />
      <PageState query={shifts} skeleton={COVER_GRID_SKELETON} empty={{ title: "No shifts planned yet" }} isEmpty={(rows) => rows.length === 0}>
        {(rows) => {
          const week = rows.filter((shift) => days.includes(shift.column) && groups.some((depot) => depot.id === shift.depot));
          const short = week.filter((shift) => (shift.have ?? 0) < (shift.need ?? 0)).length;
          return (
            <section aria-label="Cover" onKeyDown={onKeyDown} className="flex flex-col gap-3">
              <CalendarBar
                label="Cover calendar"
                period={`${dayMonth(days[0])} – ${dayMonth(days[6])}`}
                canToday={state.week !== DEFAULTS.week}
                meta={!week.length ? "No shifts this week" : short > 0 ? `${num(short)} short` : "Every slot covered"}
                actions={<FilterSelect label="Depot" value={state.depot} onValueChange={(depot) => setState({ ...state, depot })} options={DEPOT_OPTIONS} all={ALL} />}
                {...move}
              />
              <CoverGrid
                label={`Cover for the week of ${dayMonth(days[0])}`}
                columns={days.map((day) => ({ id: day, date: day }))}
                rows={SLOT_ROWS.filter((row) => groups.some((depot) => depot.id === row.group))}
                groups={groups}
                cells={week}
                cellHref={(cell) => shiftPath({ id: shiftId(cell) })}
              />
            </section>
          );
        }}
      </PageState>
    </PageBody>
  );
}
