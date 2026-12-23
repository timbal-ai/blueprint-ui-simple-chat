import { addDays, today } from "@/house/format";
import type { Progress, Tone } from "@/house/state/define";
import type { TimelineRow, TimelineState } from "@/house/time/resource-timeline";

import { calendarStart } from "./cover-data";
import { ENGINEERS, JOBS } from "./jobs-data";

export type VisitState = "on-site" | "booked" | "waiting" | "done";

/** An engineer's visit to a site for one job, a day or two long, invented for the shelf's timeline screen. */
export interface Visit {
  id: string;
  /** The engineer's row. */
  engineer: string;
  job: string;
  /** The job it is a visit for (`/gallery/screens/jobs/:id`). */
  jobId: string;
  site: string;
  /** Whole days, both counted. */
  start: string;
  end: string;
  state: VisitState;
}

export const VISIT_STATES: Record<VisitState, TimelineState> = {
  "on-site": { label: "On site", look: "solid" },
  booked: { label: "Booked", look: "soft", hue: "var(--tone-info-mark)" },
  waiting: { label: "Waiting for access", look: "outline", hue: "var(--tone-warning-mark)" },
  done: { label: "Done", look: "faint" },
};
/** The same states as the house draws them on a page: their word and tone. */
export const VISIT_MARK: Record<VisitState, { label: string; tone: Tone; progress?: Progress }> = {
  "on-site": { label: "On site", tone: "info", progress: "partial" },
  booked: { label: "Booked", tone: "info" },
  waiting: { label: "Waiting for access", tone: "warning" },
  done: { label: "Done", tone: "neutral", progress: "complete" },
};

export const ENGINEER_ROWS: TimelineRow[] = ENGINEERS.map((engineer) => ({ id: engineer.name.split(" ")[0]!.toLowerCase(), label: engineer.name, meta: engineer.trade }));

/** Four weeks back and four ahead of `around`: what is over is done, today's visits are on site, a few ahead wait for the site's key. */
export function visitsAround(around: string): Visit[] {
  const visits: Visit[] = [];
  ENGINEER_ROWS.forEach((engineer, row) => {
    for (let offset = -26 + row * 2, n = 0; offset < 30; n++) {
      const length = (n + row) % 3 === 0 ? 2 : 1;
      const job = JOBS[(row * 7 + n * 3) % JOBS.length]!;
      const last = offset + length - 1;
      const state: VisitState = last < 0 ? "done" : offset <= 0 ? "on-site" : (n + row) % 4 === 1 ? "waiting" : "booked";
      visits.push({ id: `visit-${row + 1}-${n + 1}`, engineer: engineer.id, job: job.name, jobId: job.id, site: job.site, start: addDays(around, offset), end: addDays(around, last), state });
      offset += length + 1 + ((n * 5 + row) % 3);
    }
  });
  return visits;
}

export const VISITS = visitsAround(today());

export type VisitsSpan = "14" | "28";
/** The span from the address: two weeks unless it says four. */
export const spanFromParam = (raw: string | null): VisitsSpan => (raw === "28" ? "28" : "14");
/** The first day shown, from the address: a real day (YYYY-MM-DD), else this week's Monday. */
export const fromParam = calendarStart;

export const VISITS_PATH = "/gallery/screens/visits";
export const visitPath = (visit: Pick<Visit, "id">) => `${VISITS_PATH}/${encodeURIComponent(visit.id)}`;
export const engineerOf = (visit: Pick<Visit, "engineer">) => ENGINEER_ROWS.find((row) => row.id === visit.engineer);

/** The same engineer's visits in the order of their days: what previous and next walk from one. */
export const engineerVisits = (visits: Visit[], engineer: string) => visits.filter((visit) => visit.engineer === engineer).sort((a, b) => a.start.localeCompare(b.start));
