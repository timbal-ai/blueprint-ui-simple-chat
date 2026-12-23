import { sampleStateLabel, type SampleState } from "../sample-states";
import type { MetricTrend } from "@/house/figures/metric-strip";
import { addDays, calendarDay, compact, dayMonth, dayMonthYear, num, pct, today } from "@/house/format";
import type { TableField, TableView } from "@/house/list/table-filter";
import { canCompare, lengthOf, previousPeriod, type Period, type PeriodBounds } from "@/house/time/period";

/** A maintenance job, invented for the shelf's list screen. */
export interface Job {
  id: string;
  name: string;
  /** What the job is, in a sentence that wraps in its column. */
  summary: string;
  state: SampleState;
  schedule: "Once" | "Every month" | "Every quarter" | "Every year";
  site: string;
  /** The site keeps the key: someone has to ask for it. */
  keyed: boolean;
  kind: "Inspection" | "Repair" | "Install" | "Service";
  van: boolean;
  callAhead: boolean;
  permit: boolean;
  visits: number;
  /** Who does the job, and their trade. */
  engineer: { name: string; trade: string };
}

export const ENGINEERS = [
  { name: "Mara Ellison", trade: "Gas engineer" },
  { name: "Tomas Reyes", trade: "Electrician" },
  { name: "Ines Varga", trade: "Plumber" },
  { name: "Jun Park", trade: "Fitter" },
];

const SITES = ["North depot", "Harbour office", "Mill Lane store", "All sites", "Riverside plant", "East yard"];
const SEED: [string, string, SampleState, Job["kind"], Job["schedule"]][] = [
  ["Boiler service", "Annual check of both boilers in the plant room • Gas engineer only", "open", "Service", "Every year"],
  ["Roof drains", "Clear the four roof drains before the rain season", "waiting", "Service", "Every quarter"],
  ["Fire doors", "Test every fire door closes and latches on its own", "done", "Inspection", "Every month"],
  ["Loading bay light", "Replace the failed floodlight over bay 3", "late", "Repair", "Once"],
  ["EV chargers", "Fit two chargers in the staff car park • Needs a new feed", "draft", "Install", "Once"],
  ["Lift inspection", "Insurer's inspection of the goods lift", "open", "Inspection", "Every year"],
  ["Gutter repair", "Re-seal the joint over the side entrance", "done", "Repair", "Once"],
  ["Air handling unit", "Change filters and belts on both units", "open", "Service", "Every quarter"],
  ["Emergency lighting", "Three-hour discharge test of every fitting", "waiting", "Inspection", "Every year"],
  ["Water hygiene", "Flush little-used outlets and log the temperatures", "open", "Service", "Every month"],
  ["Dock leveller", "Hydraulic leak on leveller 2 • Out of use until fixed", "late", "Repair", "Once"],
  ["CCTV upgrade", "Swap the six yard cameras for night-vision ones", "draft", "Install", "Once"],
  ["Sprinkler valves", "Weekly valve check, written in the log book", "done", "Inspection", "Every month"],
  ["Car park barrier", "Arm sticks half way up in the cold", "open", "Repair", "Once"],
  ["Solar panels", "Clean the panels and read the inverter faults", "waiting", "Service", "Every year"],
  ["Kitchen extract", "Deep clean of the canteen extract duct", "open", "Service", "Every quarter"],
];

export const JOBS: Job[] = Array.from({ length: 32 }, (_, index) => {
  const [name, summary, state, kind, schedule] = SEED[index % SEED.length]!;
  const round = Math.floor(index / SEED.length);
  return {
    id: `job-${index + 1}`,
    name: round ? `${name} ${round + 1}` : name,
    summary,
    state: round && state === "draft" ? "open" : state,
    schedule,
    site: SITES[(index * 5) % SITES.length]!,
    keyed: index % 3 === 0,
    kind,
    van: kind !== "Inspection",
    callAhead: index % 2 === 0,
    permit: kind === "Install" || index % 7 === 0,
    visits: (index * 7) % 29,
    engineer: ENGINEERS[index % ENGINEERS.length]!,
  };
});

export const JOBS_PATH = "/gallery/screens/jobs";
export const jobPath = (job: Pick<Job, "id">) => `${JOBS_PATH}/${encodeURIComponent(job.id)}`;
/** The list's sortable columns, by id: the table sorts by them, a job's page steps in the same order. */
export const JOB_SORT: Record<string, (job: Job) => string | number> = { name: (job) => job.name, state: (job) => job.state, visits: (job) => job.visits };
export const JOB_SEARCH = { text: (job: Job) => `${job.name} ${job.summary} ${job.site}` };
export const JOB_FILTERS = { state: "state", kind: "kind", site: "site" };

/** The one split of the list: the menu at the start of the bar. */
export const JOB_VIEWS: TableView<Job>[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open", match: (job) => job.state === "open" || job.state === "waiting" || job.state === "late" },
  { id: "late", label: "Late", match: (job) => job.state === "late" },
];

/** The days the jobs' figures cover: half a year, up to the last closed day. */
export const JOB_FIGURE_BOUNDS: PeriodBounds = { min: addDays(today(), -182), max: addDays(today(), -1) };

/** One measure, a value a day. */
interface DailySeries {
  days: string[];
  visits: number[];
  done: number[];
  late: number[];
}

/** What `GET /api/gallery/jobs/figures?from=&to=` answers: the period's days, and the same span before when the data reaches back. */
export interface JobFigures extends DailySeries {
  before: DailySeries | null;
}

// A day's figures, worked out from the date alone, so any period reads the same days the same way.
const noise = (day: number, salt: number) => {
  const x = Math.sin(day * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
function dailySeries(period: Period): DailySeries {
  const days = Array.from({ length: lengthOf(period) }, (_, index) => addDays(period.from, index));
  const of = (day: string) => {
    const n = Math.round(calendarDay(day).getTime() / 86_400_000);
    const weekend = [0, 6].includes(calendarDay(day).getUTCDay());
    return {
      visits: weekend ? Math.round(noise(n, 1) * 2) : 4 + Math.round(noise(n, 1) * 5),
      done: weekend ? 0 : 1 + Math.round(noise(n, 2) * 3),
      late: Math.round(noise(n, 3) ** 2 * 2.4),
    };
  };
  const rows = days.map(of);
  return { days, visits: rows.map((row) => row.visits), done: rows.map((row) => row.done), late: rows.map((row) => row.late) };
}

/** The stand-in's answer for a period inside `JOB_FIGURE_BOUNDS`. */
export function jobFiguresFor(period: Period): JobFigures {
  return { ...dailySeries(period), before: canCompare(period, JOB_FIGURE_BOUNDS) ? dailySeries(previousPeriod(period)) : null };
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const spanOf = (days: string[]) => (days.length > 1 ? `${dayMonthYear(days[0]!)} – ${dayMonthYear(days.at(-1)!)}` : dayMonthYear(days[0]!));

/** A figure's days in the period against the same span before, for the line of figures over the list. */
export function jobTrend(name: string, figures: JobFigures, measure: "visits" | "done" | "late", higherIsBetter = true): MetricTrend {
  const before = figures.before;
  return {
    name,
    title: `${name} by day`,
    current: { label: spanOf(figures.days), values: figures[measure], dates: figures.days.map(dayMonthYear) },
    comparison: before ? { label: spanOf(before.days), values: before[measure], dates: before.days.map(dayMonthYear) } : null,
    change: before && sum(before[measure]) ? sum(figures[measure]) / sum(before[measure]) - 1 : null,
    ticks: figures.days.map(dayMonth),
    format: num,
    formatAxis: compact,
    formatPercent: pct,
    higherIsBetter,
  };
}

/** A measure's total over the period. */
export const jobTotal = (figures: JobFigures, measure: "visits" | "done" | "late") => sum(figures[measure]);

/** What the bar narrows by, built from the rows. */
export function jobFields(jobs: Job[]): TableField<Job>[] {
  const of = (values: string[]) => [...new Set(values)].sort().map((value) => ({ value, label: value }));
  return [
    { id: "state", label: "State", options: [...new Set(jobs.map((job) => job.state))].map((value) => ({ value, label: sampleStateLabel(value) })), value: (job) => job.state },
    { id: "kind", label: "Kind", options: of(jobs.map((job) => job.kind)), value: (job) => job.kind },
    { id: "site", label: "Site", options: of(jobs.map((job) => job.site)), value: (job) => job.site },
  ];
}
