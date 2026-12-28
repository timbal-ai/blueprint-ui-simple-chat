import { useLocation, useNavigate, useParams } from "react-router-dom";

import { save } from "@/house/confirm/save";
import { money } from "@/house/format";
import { Forklift, Plus } from "@/house/icons";
import { HeaderActions } from "@/house/menu/header-actions";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { RecordPage, RecordRows, RecordSection, RecordState } from "@/house/record/record-page";
import { StateMark } from "@/house/state/state-mark";
import { DocumentList } from "@/house/record/document-list";
import { apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { IconButton } from "@/stacks/ui/icon-button";

import { RECORD_STATES } from "../sample-states";
import type { Machine } from "./record-data";
import { fleet, listHref, useRecordSteps } from "./record-list";

/**
 * A machine of the fleet, read: what it costs, the papers the hirer and the
 * inspector ask for, what it is, and what happened to it. The simple form of
 * a record's page: one column, three sections, the history last.
 *
 * @job Check a machine before it goes out on hire.
 * @see The papers, with the one that falls due.
 * @act Hire it out.
 */
export default function MachineScreen() {
  const { id = "th-07" } = useParams();
  const navigate = useNavigate();
  const { search, state } = useLocation();
  const back = listHref(fleet.path, search, state);
  const base = `${fleet.path}/${encodeURIComponent(id)}`;
  const step = useRecordSteps(fleet, id);
  const machine = useApiQuery<Machine>(`/api/gallery/machines/${encodeURIComponent(id)}`);
  const data = machine.data;

  const hire = async (next: Machine["state"]) => {
    if (!data) return;
    await save({
      send: () => apiSend(`/api/gallery/machines/${encodeURIComponent(id)}`, "PATCH", { state: next }),
      undo: () => apiSend(`/api/gallery/machines/${encodeURIComponent(id)}`, "PATCH", { state: data.state }),
      done: next === "hired" ? "Machine on hire" : "Machine returned",
      refresh: () => invalidateApi("/api/gallery/machines"),
    });
  };

  return (
    <PageBody width="full">
      <ScreenHeader
        back={{ to: back, label: "Fleet" }}
        title={data?.name}
        actions={
          data ? (
            <HeaderActions
              step={step}
              acts={[
                { id: "edit", label: "Edit", onSelect: () => navigate(`${base}/edit${search}`, { state }) },
                ...(data.state === "service" ? [] : [{
                  id: "hire",
                  label: data.state === "available" ? "Hire out" : "Take back",
                  primary: true,
                  onSelect: () => void hire(data.state === "available" ? "hired" : "available"),
                }]),
              ]}
            />
          ) : null
        }
      />
      <RecordState query={machine} missing={{ title: "Not in the fleet", description: "This machine is not here, or was retired.", action: { label: "Back to the fleet", onClick: () => navigate(back) } }}>
        {(m) => (
          <RecordPage
            title={m.name}
            media={<Forklift />}
            state={<StateMark tone={RECORD_STATES[m.state].tone}>{RECORD_STATES[m.state].label}</StateMark>}
            line={`${m.kind} · ${m.depot} depot`}
            history={<ActivityTimeline label={`What happened to ${m.name}`} events={m.history} visible={4} />}
          >
            <RecordSection title="Rate">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-ink">A day</span>
                <span className="text-2xl font-medium text-ink tabular-nums">{money(m.dayRate)}</span>
                <span className="text-body text-ink-secondary tabular-nums">
                  {money(m.weekRate)} a week · {money(m.monthRate)} a month{m.rateCard ? ` · ${m.rateCard}` : ""}
                </span>
              </div>
            </RecordSection>
            <RecordSection
              title="Papers"
              flush
              action={
                <IconButton variant="ghost" size="sm" aria-label="Add a paper" onClick={() => navigate(`${base}/papers/new${search}`, { state })}>
                  <Plus />
                </IconButton>
              }
            >
              <DocumentList
                label="Machine papers"
                flush
                documents={m.documents.map(({ dated, ...paper }) => ({ ...paper, updated: dated }))}
              />
            </RecordSection>
            <RecordSection title="Specifications" flush fold={{ chips: m.specs.map((spec) => spec.label) }}>
              <RecordRows columns rows={m.specs.map((spec) => ({ id: spec.id, label: spec.label, value: spec.value ?? "Not filled in" }))} />
            </RecordSection>
          </RecordPage>
        )}
      </RecordState>
    </PageBody>
  );
}
