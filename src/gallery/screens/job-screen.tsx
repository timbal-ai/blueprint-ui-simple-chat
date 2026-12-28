import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { save } from "@/house/confirm/save";
import { day } from "@/house/format";
import { ClipboardCheck, Plug, Refresh, Wrench } from "@/house/icons";
import { readAddress } from "@/house/list/table-address";
import { shownRows } from "@/house/list/table-filter";
import { RecordPage, RecordRows, RecordSection, RecordState } from "@/house/record/record-page";
import { FactRow, FactsGroup } from "@/house/record/record-fields";
import { HeaderActions } from "@/house/menu/header-actions";
import { StateMark } from "@/house/state/state-mark";
import { StatusBadge } from "@/house/state/status-badge";
import { apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { neighbours, useRecordReturn } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/stacks/ui/avatar";

import { sampleStateLabel, sampleStateProgress, sampleStateTone } from "../sample-states";
import { recordSteps } from "./record-list";
import { JOB_FILTERS, JOB_SEARCH, JOB_SORT, JOB_VIEWS, jobFields, JOBS_PATH, jobPath, type Job } from "./jobs-data";
import { engineerOf, VISIT_MARK, visitPath, type Visit } from "./visits-data";

const KIND = { Inspection: <ClipboardCheck />, Repair: <Wrench />, Install: <Plug />, Service: <Refresh /> };
const FIGURES = `${JOBS_PATH}/figures`;

/**
 * One site job on its own page, opened from the list: what it is, its visits
 * (each opens its own page), and where, who and what it needs quiet at the
 * side. Previous and next walk the list as it was left: its view, search,
 * filters and order.
 *
 * @job Keep one site job moving.
 * @see Its state, and its next visit.
 * @act Mark it as done.
 */
export default function JobScreen() {
  const { id = "job-1" } = useParams();
  const navigate = useNavigate();
  // A job opens from either list, the plain one or the one with its figures: the way back is the one it came from.
  const fromFigures = useLocation().pathname.startsWith(`${FIGURES}/`);
  const way = useRecordReturn(fromFigures ? FIGURES : JOBS_PATH);
  const jobAt = (job: Pick<Job, "id">) => (fromFigures ? `${FIGURES}/${encodeURIComponent(job.id)}` : jobPath(job));
  const job = useApiQuery<Job>(`/api/gallery/jobs/${encodeURIComponent(id)}`);
  const all = useApiQuery<Job[]>("/api/gallery/jobs");
  const visits = useApiQuery<Visit[]>("/api/gallery/visits");
  const steps = useMemo(() => {
    const rows = all.data ?? [];
    const address = readAddress(new URLSearchParams(way.search), { filters: JOB_FILTERS });
    const sortBy = address.sort && Object.hasOwn(JOB_SORT, address.sort.id) ? JOB_SORT[address.sort.id] : undefined;
    const order = shownRows(rows, { ...address, search: JOB_SEARCH, fields: jobFields(rows), views: JOB_VIEWS, sortBy });
    return neighbours(order, (row) => row.id === id);
  }, [all.data, way.search, id]);

  const markDone = (current: Job) =>
    void save({
      send: () => apiSend(`/api/gallery/jobs/${encodeURIComponent(current.id)}`, "PATCH", { state: "done" }),
      undo: () => apiSend(`/api/gallery/jobs/${encodeURIComponent(current.id)}`, "PATCH", { state: current.state }),
      refresh: () => invalidateApi("/api/gallery/jobs"),
      done: `${current.name}: marked as done`,
    });

  return (
    <PageBody width="full">
      <ScreenHeader
        back={{ to: way.back, label: "Jobs" }}
        title={job.data?.name}
        actions={
          <HeaderActions
            acts={job.data && job.data.state !== "done" ? [{ id: "done", label: "Mark as done", primary: true, onSelect: () => markDone(job.data!) }] : []}
            step={way.state && recordSteps(steps, jobAt, way.state)}
          />
        }
      />
      <RecordState query={job} aside sections={2} missing={{ title: "No such job", description: "It was removed, or the link is not right.", action: { label: "Back to jobs", onClick: () => navigate(way.back) } }}>
        {(current) => {
          const mine = (visits.data ?? []).filter((visit) => visit.jobId === current.id).sort((a, b) => b.start.localeCompare(a.start));
          const needs = [current.van && "A van", current.callAhead && "Call ahead", current.permit && "A permit"].filter((need): need is string => Boolean(need));
          return (
            <RecordPage
              title={current.name}
              media={KIND[current.kind]}
              state={
                <StateMark tone={sampleStateTone(current.state)} progress={sampleStateProgress(current.state)}>
                  {sampleStateLabel(current.state)}
                </StateMark>
              }
              line={`${current.kind} · ${current.schedule}`}
              aside={
                <>
                  <FactsGroup title="Engineer">
                    <FactRow>
                      <span className="inline-flex items-center gap-2">
                        <Avatar name={current.engineer.name} size="xs" />
                        {current.engineer.name}
                      </span>
                    </FactRow>
                    <FactRow quiet>{current.engineer.trade}</FactRow>
                  </FactsGroup>
                  <FactsGroup title="Site">
                    <FactRow>{current.site}</FactRow>
                    <FactRow quiet>{current.keyed ? "The site keeps the key" : "Open access"}</FactRow>
                  </FactsGroup>
                  {needs.length ? (
                    <FactsGroup title="Needs">
                      {needs.map((need) => (
                        <FactRow key={need}>{need}</FactRow>
                      ))}
                    </FactsGroup>
                  ) : null}
                </>
              }
            >
              <RecordSection title="The work">
                <p className="text-body text-ink">{current.summary}</p>
              </RecordSection>
              <RecordSection title="Visits" flush>
                {mine.length ? (
                  <RecordRows
                    href={(visitId) => visitPath({ id: visitId })}
                    rows={mine.map((visit) => ({
                      id: visit.id,
                      label: visit.start === visit.end ? day(visit.start) : `${day(visit.start)} – ${day(visit.end)}`,
                      detail: engineerOf(visit)?.label === current.engineer.name ? undefined : engineerOf(visit)?.label,
                      end: visit.state === "waiting" ? <StatusBadge tone="warning">{VISIT_MARK.waiting.label}</StatusBadge> : VISIT_MARK[visit.state].label,
                    }))}
                  />
                ) : null}
              </RecordSection>
            </RecordPage>
          );
        }}
      </RecordState>
    </PageBody>
  );
}
