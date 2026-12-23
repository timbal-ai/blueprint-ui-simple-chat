import { addDays, calendarDay, day, dayMonth, num, today } from "@/house/format";
import type { ReportDataset, ReportState } from "@/house/report/report-model";

import { ENGINEERS, type Job } from "./jobs-data";

/** One finished visit, as the visits' log keeps it: the day it ended, who, where, what, and the hours on site. */
export interface VisitLogEntry {
  id: string;
  day: string;
  engineer: string;
  site: string;
  kind: Job["kind"];
  hours: number;
}

const SITES = ["North depot", "Harbour office", "Mill Lane store", "Riverside plant", "East yard"];
const KINDS: Job["kind"][] = ["Service", "Repair", "Inspection", "Install"];
const DAYS = 120;

// Worked out from the date alone, so the log reads the same on every load.
const noise = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** The last 120 days up to yesterday: a handful of visits a weekday, one now and then at a weekend. */
export const VISIT_LOG: VisitLogEntry[] = Array.from({ length: DAYS }, (_, index) => addDays(today(), index - DAYS)).flatMap((date) => {
  const n = Math.round(calendarDay(date).getTime() / 86_400_000);
  const weekend = [0, 6].includes(calendarDay(date).getUTCDay());
  const count = weekend ? Math.round(noise(n) * 1.4) : 3 + Math.round(noise(n) * 4);
  return Array.from({ length: count }, (_, visit) => {
    const seed = n * 10 + visit;
    return {
      id: `log-${date}-${visit + 1}`,
      day: date,
      engineer: ENGINEERS[Math.floor(noise(seed + 1) * ENGINEERS.length)]!.name,
      site: SITES[Math.floor(noise(seed + 2) * SITES.length)]!,
      kind: KINDS[Math.floor(noise(seed + 3) ** 1.6 * KINDS.length)]!,
      hours: 1 + Math.round(noise(seed + 4) * 10) / 2,
    };
  });
});

const hours = (visits: VisitLogEntry[]) => visits.reduce((sum, visit) => sum + visit.hours, 0);
const category = (id: "engineer" | "site" | "kind", label: string, plural: string) => ({ id, label, plural, kind: "category" as const, key: (visit: VisitLogEntry) => visit[id], name: (key: string) => key });
const hoursOf = (value: number) => `${num(value)} h`;

/** What the visit report measures and cuts by. */
export const VISIT_REPORT: ReportDataset<VisitLogEntry> = {
  day: (visit) => visit.day,
  metrics: [
    { id: "visits", label: "Visits", scale: "visits", value: (visits) => visits.length, format: num, cumulative: true, summary: "total" },
    { id: "hours", label: "Hours on site", scale: "hours", value: hours, format: hoursOf, cumulative: true, summary: "total" },
    { id: "length", label: "Hours a visit", scale: "hours per visit", value: (visits) => (visits.length ? hours(visits) / visits.length : 0), format: hoursOf, summary: "average" },
  ],
  dimensions: [
    { id: "day", label: "Day", plural: "days", kind: "time", key: (visit) => visit.day, name: day, short: dayMonth },
    category("engineer", "Engineer", "engineers"),
    category("site", "Site", "sites"),
    category("kind", "Kind", "kinds"),
  ],
  filters: ["engineer", "kind"],
};

export const VISIT_REPORT_DEFAULTS: ReportState = { period: "30d", compare: true, metrics: ["visits"], dim: "day", split: null, chart: "line", cumulative: false, filters: {} };

/** The report's fixed views, leading the pill row. */
export const VISIT_REPORT_VIEWS: { id: string; label: string; state: Partial<ReportState> }[] = [
  { id: "visits", label: "Visits by day", state: {} },
  { id: "engineers", label: "Hours by engineer", state: { metrics: ["hours"], dim: "engineer", compare: false } },
  { id: "kinds", label: "Last week by kind", state: { period: "7d", split: "kind", chart: "bars", compare: false } },
];
