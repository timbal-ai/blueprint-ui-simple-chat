import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { save } from "@/house/confirm/save";
import { longDay, num, today } from "@/house/format";
import { CalendarDays } from "@/house/icons";
import { RecordPage, RecordRows, RecordSection, RecordState } from "@/house/record/record-page";
import { FactRow, FactsGroup } from "@/house/record/record-fields";
import { HeaderActions } from "@/house/menu/header-actions";
import { StateMark } from "@/house/state/state-mark";
import { apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { neighbours, useRecordReturn } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";

import { recordSteps } from "./record-list";
import { COVER, depotOf, gapsOf, isShort, mondayOf, shiftPath, slotOf, type Shift } from "./cover-data";

/**
 * One slot of the week on its own page, opened from the cover grid: who is
 * on it and the places still open, in one card whose foot fills them; the
 * slot's hours and need quiet at the side. Previous and next walk the week's
 * gaps, day by day, and filling one moves on to the next.
 *
 * @job Fill one gap in the week's cover.
 * @see The places still open.
 * @act Assign relief to the draft rota.
 */
export default function ShiftScreen() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const way = useRecordReturn(COVER);
  const shift = useApiQuery<Shift>(`/api/gallery/cover/${encodeURIComponent(id)}`);
  const all = useApiQuery<Shift[]>("/api/gallery/cover");
  const column = shift.data?.column;
  const gaps = useMemo(() => {
    const address = new URLSearchParams(way.search);
    return gapsOf(all.data ?? [], address.get("week") ?? mondayOf(column ?? today()), address.get("depot"));
  }, [all.data, way.search, column]);
  const steps = neighbours(gaps, (row) => row.id === id);
  const [busy, setBusy] = useState(false);

  const relieve = async (slot: Shift) => {
    const path = `/api/gallery/cover/${encodeURIComponent(slot.id)}`;
    setBusy(true);
    const answer = await save({
      send: () => apiSend(path, "PATCH", { have: slot.need, people: [...(slot.people ?? []), ...Array.from({ length: (slot.need ?? 0) - (slot.have ?? 0) }, () => "Relief")] }),
      undo: () => apiSend(path, "PATCH", { have: slot.have, people: slot.people }).then(() => navigate(shiftPath(slot), { state: way.state })),
      refresh: () => invalidateApi("/api/gallery/cover"),
      done: "Relief assigned",
    });
    setBusy(false);
    if (answer === undefined) return;
    const next = steps.next ?? steps.previous;
    navigate(next ? shiftPath(next) : way.back, { state: way.state });
  };

  return (
    <PageBody width="full">
      <ScreenHeader
        back={{ to: way.back, label: "Cover" }}
        title={shift.data ? slotOf(shift.data)?.label : undefined}
        actions={<HeaderActions step={way.state && recordSteps(steps, shiftPath, way.state)} />}
      />
      <RecordState query={shift} aside sections={1} missing={{ title: "No such slot", description: "This slot is not on the rota.", action: { label: "Back to cover", onClick: () => navigate(way.back) } }}>
        {(slot) => {
          const missing = Math.max(0, (slot.need ?? 0) - (slot.have ?? 0));
          const row = slotOf(slot);
          return (
            <RecordPage
              title={row?.label ?? slot.row}
              media={<CalendarDays />}
              state={missing ? <StateMark tone="danger">{`${num(missing)} short`}</StateMark> : <StateMark tone="success">Covered</StateMark>}
              line={`${longDay(slot.column)} · ${depotOf(slot)?.label ?? slot.depot}`}
              aside={
                <FactsGroup title="Slot">
                  <FactRow label="Hours">{row?.detail}</FactRow>
                  <FactRow label="Needs">{num(slot.need)}</FactRow>
                </FactsGroup>
              }
            >
              <RecordSection title="On the shift" flush>
                <RecordRows
                  rows={[
                    ...(slot.people ?? []).map((person, index) => ({
                      id: `p${index}`,
                      label: (
                        <span className="flex items-center gap-2.5">
                          <Avatar name={person} size="xs" />
                          {person}
                        </span>
                      ),
                    })),
                    ...Array.from({ length: missing }, (_, index) => ({ id: `open${index}`, label: <span className="text-ink-secondary">Open place</span> })),
                  ]}
                />
                {isShort(slot) ? (
                  <div className="flex justify-end border-t border-hairline px-4 py-3">
                    <Button variant="primary" size="sm" disabled={busy} onClick={() => void relieve(slot)}>
                      Assign relief
                    </Button>
                  </div>
                ) : null}
              </RecordSection>
            </RecordPage>
          );
        }}
      </RecordState>
    </PageBody>
  );
}
