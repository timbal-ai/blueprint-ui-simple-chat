import { save } from "@/house/confirm/save";
import { num, today } from "@/house/format";
import { Building, ClipboardCheck, Lock, LockOpen, Phone, Plug, Refresh, ShieldCheck, Truck, Wrench } from "@/house/icons";
import { MetricStrip } from "@/house/figures/metric-strip";
import { PageState } from "@/house/layout/page-state";
import { IconCell, IconSet, TitleCell } from "@/house/list/cells";
import type { TableColumn } from "@/house/list/table-fit";
import { TablePanel } from "@/house/list/table-panel";
import { useTableAddress } from "@/house/list/use-table-address";
import { StatusBadge } from "@/house/state/status-badge";
import { formatPeriod, PERIOD_PRESETS, periodFromParam, periodToParam, presetsWithin } from "@/house/time/period";
import { PeriodPicker } from "@/house/time/period-picker";
import { apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn } from "@/lib/list-return";
import { urlText, useUrlState } from "@/lib/use-url-state";
import { PageFill } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

import { JOB_FIGURE_BOUNDS, JOB_FILTERS, JOBS_PATH, JOB_SEARCH, JOB_SORT, JOB_VIEWS, jobFields, jobTotal, jobTrend, type Job, type JobFigures } from "./jobs-data";

const KIND = { Inspection: <ClipboardCheck />, Repair: <Wrench />, Install: <Plug />, Service: <Refresh /> };

// Every kind of cell a list needs, none drawn by hand (`@/house/list/cells`).
const COLUMNS: TableColumn<Job>[] = [
  { id: "name", header: "Job", priority: 1, sortValue: JOB_SORT.name, cell: (job) => <TitleCell title={job.name} description={job.summary} /> },
  { id: "state", header: "State", priority: 1, sortValue: JOB_SORT.state, cell: (job) => <StatusBadge state={job.state} /> },
  { id: "schedule", header: "Schedule", priority: 3 },
  { id: "site", header: "Site", cell: (job) => <IconCell icon={<Building />}>{job.site}</IconCell> },
  { id: "access", header: "Access", priority: 4, cell: (job) => <IconCell icon={job.keyed ? <Lock /> : <LockOpen />} label={job.keyed ? "The site keeps the key" : "Open access"} /> },
  { id: "kind", header: "Kind", priority: 3, cell: (job) => <IconCell icon={KIND[job.kind]}>{job.kind}</IconCell> },
  {
    id: "needs",
    header: "Needs",
    priority: 4,
    cell: (job) => (
      <IconSet
        items={[
          { id: "van", icon: <Truck />, label: "A van", on: job.van },
          { id: "call", icon: <Phone />, label: "Call ahead", on: job.callAhead },
          { id: "permit", icon: <ShieldCheck />, label: "A permit", on: job.permit },
        ]}
      />
    ),
  },
  { id: "visits", header: "Visits", numeric: true, sortValue: JOB_SORT.visits },
];

/**
 * The shelf's list screen: the shape of a page whose job is a list, written
 * with the fewest props. The header takes its title and glyph from the rail's
 * row; the list hangs on the page with its one bar; the count is in the pager.
 *
 * @job Keep the site jobs moving.
 * @see The first job that waits, in the list.
 * @act Open a job.
 */
export default function JobsScreen() {
  return <Jobs list={JOBS_PATH} />;
}

/** The same screen with a line of figures over the bar: an addition, not part of the default. */
export function JobsScreenWithFigures() {
  return <Jobs figures="line" list={`${JOBS_PATH}/figures`} />;
}

/** The same screen with up to four short figures in the header: they stay on the title's line, or wrap under it when the page is narrow. */
export function JobsScreenWithHeaderFigures() {
  return <Jobs figures="header" list={JOBS_PATH} />;
}

function Jobs({ figures, list }: { figures?: "line" | "header"; list: string }) {
  const jobs = useApiQuery<Job[]>("/api/gallery/jobs");
  const address = useTableAddress({ filters: JOB_FILTERS });
  useListReturn();

  // A write the person can take back: `save` sends it, reads the list again and offers Undo.
  const markDone = (rows: Job[]) =>
    void save({
      send: () => Promise.all(rows.map((job) => apiSend(`/api/gallery/jobs/${encodeURIComponent(job.id)}`, "PATCH", { state: "done" }))),
      undo: () => Promise.all(rows.map((job) => apiSend(`/api/gallery/jobs/${encodeURIComponent(job.id)}`, "PATCH", { state: job.state }))),
      refresh: () => invalidateApi("/api/gallery/jobs"),
      done: `${num(rows.length)} marked done`,
    });

  return (
    <PageFill width="full">
      <ScreenHeader status={figures === "header" && jobs.data ? <JobCounts jobs={jobs.data} /> : undefined} />
      <PageState query={jobs} skeleton="page" empty={{ title: "No jobs yet" }} isEmpty={(rows) => rows.length === 0}>
        {(rows) => (
          <>
            {figures === "line" ? <JobFiguresLine /> : null}
            <TablePanel
              {...address}
              rows={rows}
              columns={COLUMNS}
              getRowId={(job) => job.id}
              rowHref={(job) => `${list}/${encodeURIComponent(job.id)}`}
              search={JOB_SEARCH}
              fields={jobFields(rows)}
              views={JOB_VIEWS}
              itemLabel="jobs"
              itemOne="job"
              selection={{
                actions: [
                  { id: "done", label: "Mark as done", run: markDone },
                ],
              }}
            />
          </>
        )}
      </PageState>
    </PageFill>
  );
}

function JobCounts({ jobs }: { jobs: Job[] }) {
  const count = (state: Job["state"]) => num(jobs.filter((job) => job.state === state).length);
  return (
    <MetricStrip
      size="compact"
      label="Jobs by state"
      metrics={[
        { label: "Late", value: count("late") },
        { label: "Waiting", value: count("waiting") },
        { label: "Open", value: count("open") },
        { label: "Done", value: count("done") },
      ]}
    />
  );
}

const PERIOD = { period: urlText("period") };
const LAST_30 = { period: "30d" };

/**
 * The jobs' figures over a period the person picks: every figure is a total of
 * days, so the period changes each of them, and each opens its days against
 * the same span before. The period lives in the address.
 */
function JobFiguresLine() {
  const now = today();
  const presets = presetsWithin(PERIOD_PRESETS, now, JOB_FIGURE_BOUNDS);
  const { state, setState } = useUrlState(PERIOD, LAST_30);
  const period = periodFromParam(state.period, presets, now, JOB_FIGURE_BOUNDS) ?? periodFromParam(LAST_30.period, presets, now, JOB_FIGURE_BOUNDS)!;
  const figures = useApiQuery<JobFigures>(`/api/gallery/jobs/figures?from=${period.from}&to=${period.to}`);
  return (
    <PageState query={figures} skeleton={{ bands: [{ height: 84 }] }}>
      {(data) => (
        <MetricStrip
          label={formatPeriod(period, now)}
          lead={<PeriodPicker value={period} presets={presets} bounds={JOB_FIGURE_BOUNDS} today={now} onChange={(next) => setState({ period: periodToParam(next, presets, now, JOB_FIGURE_BOUNDS.max) })} />}
          metrics={[
            { label: "Visits", value: num(jobTotal(data, "visits")), trend: jobTrend("Visits", data, "visits") },
            { label: "Jobs done", value: num(jobTotal(data, "done")), trend: jobTrend("Jobs done", data, "done") },
            { label: "Gone late", value: num(jobTotal(data, "late")), trend: jobTrend("Gone late", data, "late", false) },
          ]}
        />
      )}
    </PageState>
  );
}
