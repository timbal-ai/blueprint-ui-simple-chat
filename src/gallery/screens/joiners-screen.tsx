import { dayMonth, num } from "@/house/format";
import { FilterSelect } from "@/house/layout/filter-select";
import type { SkeletonPage } from "@/house/layout/page-skeleton";
import { PageState } from "@/house/layout/page-state";
import { Toolbar } from "@/house/layout/toolbar";
import { RecordRows, RecordSection } from "@/house/record/record-page";
import { StatusBadge } from "@/house/state/status-badge";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn, useRecordClick } from "@/lib/list-return";
import { urlChoice, useUrlState } from "@/lib/use-url-state";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { PipelineBoard } from "@/house/list/pipeline-board";

import { DEPOTS, joinerPath, lateOf, STAGES, type Joiner } from "./joiners-data";

const SCHEMA = { depot: urlChoice("depot", DEPOTS.map((depot) => depot.value)) };
const ALL = { value: "all", label: "All garages" };
const DEFAULTS = { depot: ALL.value };
const SKELETON: SkeletonPage = { bands: [{ height: 32 }, { height: 360, cells: [3, 3, 3, 3] }] };

/**
 * The shelf's joiners screen: who is joining, by how far they have come
 * (a board where the page is wide, the stages one under another where it is
 * not); each one opens their own page, on their checklist.
 *
 * @job Take each joiner through their first weeks.
 * @see The joiners with a late step.
 * @act Open one, and tick a step done.
 */
export default function JoinersScreen() {
  const joiners = useApiQuery<Joiner[]>("/api/gallery/joiners");
  const { state, setState } = useUrlState(SCHEMA, DEFAULTS);
  const open = useRecordClick();
  useListReturn();

  return (
    <PageBody width="full">
      <ScreenHeader />
      <Toolbar>
        <FilterSelect label="Garage" value={state.depot} onValueChange={(depot) => setState({ depot })} options={DEPOTS} all={ALL} />
      </Toolbar>
      <PageState query={joiners} skeleton={SKELETON} empty={{ title: "Nobody is joining" }} isEmpty={(rows) => rows.length === 0}>
        {(rows) => {
          const shown = state.depot === ALL.value ? rows : rows.filter((joiner) => joiner.depot === state.depot);
          return (
            <>
              <div className="hidden @5xl/page:block">
                <PipelineBoard
                  label="Joiners by stage"
                  unit={["joiner", "joiners"]}
                  emptyText="Nobody in {stage}"
                  stages={STAGES}
                  items={shown.map((joiner) => ({
                    id: joiner.id,
                    stage: joiner.stage,
                    name: joiner.name,
                    detail: joiner.role,
                    status: lateOf(joiner) > 0 ? { label: `${num(lateOf(joiner))} late`, tone: "danger" } : undefined,
                    meta: `Starts ${dayMonth(joiner.starts)}`,
                  }))}
                  itemHref={joinerPath}
                  onNavigate={open}
                />
              </div>
              <div className="flex flex-col gap-6 @5xl/page:hidden">
                {STAGES.map((stage) => {
                  const here = shown.filter((joiner) => joiner.stage === stage.id);
                  return here.length > 0 ? (
                    <RecordSection key={stage.id} title={stage.label} flush>
                      <RecordRows
                        href={(id) => joinerPath({ id })}
                        rows={here.map((joiner) => ({
                          id: joiner.id,
                          label: joiner.name,
                          detail: `${joiner.role} · starts ${dayMonth(joiner.starts)}`,
                          end: lateOf(joiner) > 0 ? <StatusBadge tone="danger">{`${num(lateOf(joiner))} late`}</StatusBadge> : undefined,
                        }))}
                      />
                    </RecordSection>
                  ) : null;
                })}
              </div>
            </>
          );
        }}
      </PageState>
    </PageBody>
  );
}
