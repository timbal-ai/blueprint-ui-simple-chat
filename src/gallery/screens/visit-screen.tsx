import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { save } from "@/house/confirm/save";
import { day, daysBetween, num } from "@/house/format";
import { Wrench } from "@/house/icons";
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

import { recordSteps } from "./record-list";
import { jobPath, type Job } from "./jobs-data";
import { engineerOf, engineerVisits, VISIT_MARK, VISITS_PATH, visitPath, type Visit } from "./visits-data";

/**
 * One engineer's visit on its own page, opened from the timeline: its days
 * and its site, and the job it is for, which opens its own page. A visit
 * waiting for the site's key has its one act in the header. Previous and
 * next walk the same engineer's visits, day by day.
 *
 * @job Get one visit done.
 * @see Whether it waits for the site's key.
 * @act Confirm access.
 */
export default function VisitScreen() {
  const { id = "visit-1-1" } = useParams();
  const navigate = useNavigate();
  const way = useRecordReturn(VISITS_PATH);
  const visit = useApiQuery<Visit>(`/api/gallery/visits/${encodeURIComponent(id)}`);
  const all = useApiQuery<Visit[]>("/api/gallery/visits");
  const job = useApiQuery<Job>(visit.data ? `/api/gallery/jobs/${encodeURIComponent(visit.data.jobId)}` : null);
  const engineer = visit.data?.engineer;
  const steps = useMemo(() => neighbours(engineer ? engineerVisits(all.data ?? [], engineer) : [], (row) => row.id === id), [all.data, engineer, id]);

  const confirm = (current: Visit) =>
    void save({
      send: () => apiSend(`/api/gallery/visits/${encodeURIComponent(current.id)}`, "PATCH", { state: "booked" }),
      undo: () => apiSend(`/api/gallery/visits/${encodeURIComponent(current.id)}`, "PATCH", { state: current.state }),
      refresh: () => invalidateApi("/api/gallery/visits"),
      done: `${current.job}: access confirmed`,
    });

  return (
    <PageBody width="full">
      <ScreenHeader
        back={{ to: way.back, label: "Visits" }}
        title={visit.data?.job}
        actions={
          <HeaderActions
            acts={visit.data?.state === "waiting" ? [{ id: "access", label: "Access confirmed", primary: true, onSelect: () => confirm(visit.data!) }] : []}
            step={way.state && recordSteps(steps, visitPath, way.state)}
          />
        }
      />
      <RecordState query={visit} aside sections={1} missing={{ title: "No such visit", description: "It was moved or removed.", action: { label: "Back to visits", onClick: () => navigate(way.back) } }}>
        {(current) => {
          const who = engineerOf(current);
          const mark = VISIT_MARK[current.state];
          const length = daysBetween(current.start, current.end) + 1;
          return (
            <RecordPage
              title={current.job}
              media={<Wrench />}
              state={
                <StateMark tone={mark.tone} progress={mark.progress}>
                  {mark.label}
                </StateMark>
              }
              line={current.site}
              notice={current.state === "waiting" ? "The site keeps the key: confirm access with the site before the visit." : undefined}
              aside={
                <>
                  <FactsGroup title="Engineer">
                    <FactRow>
                      <span className="inline-flex items-center gap-2">
                        <Avatar name={who?.label ?? current.engineer} size="xs" />
                        {who?.label ?? current.engineer}
                      </span>
                    </FactRow>
                    {who?.meta ? <FactRow quiet>{who.meta}</FactRow> : null}
                  </FactsGroup>
                  <FactsGroup title="Visit">
                    <FactRow label="Starts">{day(current.start)}</FactRow>
                    <FactRow label="Ends">{day(current.end)}</FactRow>
                    <FactRow label="Days">{num(length)}</FactRow>
                  </FactsGroup>
                </>
              }
            >
              <RecordSection title="The job" flush>
                <RecordRows href={() => jobPath({ id: current.jobId })} rows={[{ id: "job", label: job.data?.summary ?? current.job, detail: job.data ? `${job.data.kind} · ${job.data.schedule}` : undefined }]} />
              </RecordSection>
            </RecordPage>
          );
        }}
      </RecordState>
    </PageBody>
  );
}
