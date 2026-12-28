import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { save } from "@/house/confirm/save";
import { dayMonth, num } from "@/house/format";
import { Checklist } from "@/house/record/checklist";
import { RecordPage, RecordSection, RecordState } from "@/house/record/record-page";
import { FactRow, FactsGroup } from "@/house/record/record-fields";
import { HeaderActions } from "@/house/menu/header-actions";
import { StateMark } from "@/house/state/state-mark";
import { apiRequest, apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { neighbours, useRecordReturn } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/stacks/ui/avatar";

import { recordSteps } from "./record-list";
import { boardOrder, DEPOTS, JOINERS_PATH, joinerPath, lateSteps, PHASES, STAGES, type Joiner } from "./joiners-data";

/**
 * One joiner on their own page, opened from the board: their first weeks as
 * a checklist, phase by phase, the late steps said; where they join and when,
 * quiet at the side. Previous and next walk the board, stage by stage.
 *
 * @job Take one joiner through their first weeks.
 * @see The steps that are late.
 * @act Tick a step done.
 */
export default function JoinerScreen() {
  const { id = "j2" } = useParams();
  const navigate = useNavigate();
  const way = useRecordReturn(JOINERS_PATH);
  const joiner = useApiQuery<Joiner>(`/api/gallery/joiners/${encodeURIComponent(id)}`);
  const all = useApiQuery<Joiner[]>("/api/gallery/joiners");
  const depot = new URLSearchParams(way.search).get("depot");
  const order = useMemo(() => boardOrder(all.data ?? [], depot), [all.data, depot]);
  const steps = neighbours(order, (row) => row.id === id);

  const tick = (person: Joiner, taskId: string, done: boolean) => {
    const path = `/api/gallery/joiners/${encodeURIComponent(person.id)}`;
    void save({
      send: () => apiSend(path, "PATCH", { tasks: person.tasks.map((task) => (task.id === taskId ? { ...task, done } : task)) }),
      undo: async () => {
        const latest = await apiRequest<Joiner>(path);
        return apiSend(path, "PATCH", { tasks: latest.tasks.map((task) => task.id === taskId ? { ...task, done: !done } : task) });
      },
      refresh: () => invalidateApi("/api/gallery/joiners"),
      done: done ? "Step done" : "Step open again",
    });
  };

  return (
    <PageBody width="full">
      <ScreenHeader
        back={{ to: way.back, label: "Joiners" }}
        title={joiner.data?.name}
        actions={<HeaderActions step={way.state && recordSteps(steps, joinerPath, way.state)} />}
      />
      <RecordState query={joiner} aside sections={1} missing={{ title: "Not joining", description: "Nobody joins under this link.", action: { label: "Back to joiners", onClick: () => navigate(way.back) } }}>
        {(person) => {
          const late = lateSteps(person);
          const stage = STAGES.find((option) => option.id === person.stage)?.label ?? person.stage;
          const garage = DEPOTS.find((option) => option.value === person.depot)?.label ?? person.depot;
          return (
            <RecordPage
              title={person.name}
              media={<Avatar name={person.name} size="md" />}
              state={late.length ? <StateMark tone="danger">{`${num(late.length)} late`}</StateMark> : <StateMark tone="neutral" progress="partial">{stage}</StateMark>}
              line={person.role}
              notice={late.length ? `${late.map((task) => task.title).join(", ")}: past due, with ${[...new Set(late.map((task) => task.owner))].join(" and ")}.` : undefined}
              aside={
                <FactsGroup title="Joining">
                  <FactRow label="Starts">{dayMonth(person.starts)}</FactRow>
                  <FactRow label="Garage">{garage}</FactRow>
                  {late.length ? <FactRow label="Stage">{stage}</FactRow> : null}
                </FactsGroup>
              }
            >
              <RecordSection title="First weeks">
                <Checklist label={`Steps for ${person.name}`} phases={PHASES} tasks={person.tasks} onToggle={(task, done) => tick(person, task.id, done)} />
              </RecordSection>
            </RecordPage>
          );
        }}
      </RecordState>
    </PageBody>
  );
}
