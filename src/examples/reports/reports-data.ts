/**
 * Demo data for the Reports screen.
 *
 * There is no analytics endpoint behind this prototype, so the numbers are
 * generated here: an hourly model per agent (weekday and hour-of-day shape, a
 * growth trend, hashed noise and one incident), aggregated the way an API
 * response would be. Values are a pure function of the calendar hour, so a
 * range, its previous period and the per-agent rows always add up, and a
 * reload shows the same figures. Replace `buildReport` with a fetch to wire
 * real data; the screen only depends on the `Report` shape.
 */

export type RangeKey = "24h" | "7d" | "28d" | "90d";
export type MetricKey = "runs" | "success" | "p95" | "cost";

export const RANGES: Record<RangeKey, { label: string; noun: string; buckets: number; unit: "hour" | "day" }> = {
  "24h": { label: "24h", noun: "24 hours", buckets: 24, unit: "hour" },
  "7d": { label: "7d", noun: "7 days", buckets: 7, unit: "day" },
  "28d": { label: "28d", noun: "28 days", buckets: 28, unit: "day" },
  "90d": { label: "90d", noun: "90 days", buckets: 90, unit: "day" },
};
export const RANGE_KEYS = Object.keys(RANGES) as RangeKey[];

interface AgentModel {
  id: string;
  name: string;
  /** Runs on a typical weekday. */
  dailyRuns: number;
  /** Share of a weekday's runs that a weekend day gets. */
  weekend: number;
  /** Relative change across the 180 days the model covers. */
  growth: number;
  /** Hour-of-day weights, local time. */
  hours: (hour: number) => number;
  errorRate: number;
  /** Median latency of a run, in ms. The p95 is derived from it. */
  p50: number;
  costPerRun: number;
}

const office = (hour: number) => (hour >= 8 && hour <= 19 ? 1 + 0.5 * Math.sin(((hour - 8) / 11) * Math.PI) : 0.12);
const overnight = (hour: number) => (hour >= 1 && hour <= 4 ? 1 : 0.02);
const daytime = (hour: number) => (hour >= 7 && hour <= 22 ? 0.9 : 0.3);

const AGENT_MODELS: AgentModel[] = [
  { id: "support", name: "Support agent", dailyRuns: 1420, weekend: 0.42, growth: 0.34, hours: office, errorRate: 0.021, p50: 1800, costPerRun: 0.012 },
  { id: "billing", name: "Billing assistant", dailyRuns: 640, weekend: 0.3, growth: 0.18, hours: office, errorRate: 0.029, p50: 2400, costPerRun: 0.018 },
  { id: "research", name: "Research agent", dailyRuns: 410, weekend: 0.6, growth: -0.08, hours: daytime, errorRate: 0.048, p50: 7400, costPerRun: 0.085 },
  { id: "onboarding", name: "Onboarding guide", dailyRuns: 310, weekend: 0.5, growth: 0.8, hours: office, errorRate: 0.036, p50: 2100, costPerRun: 0.009 },
  { id: "nightly", name: "Nightly digest", dailyRuns: 96, weekend: 1, growth: 0.05, hours: overnight, errorRate: 0.012, p50: 12500, costPerRun: 0.21 },
];

export const AGENTS = AGENT_MODELS.map(({ id, name }) => ({ id, name }));
export type AgentFilter = "all" | (typeof AGENTS)[number]["id"];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const MODEL_SPAN_DAYS = 180;
/** The working week: a slow Monday, a midweek peak, an early Friday. Indexed by `Date.getDay()`. */
const WEEKDAY_SHAPE = [1, 0.9, 1.02, 1.1, 1.04, 0.84, 1];
/** Saturday keeps a little more traffic than Sunday. */
const WEEKEND_SHAPE = [1.1, 0.9];
/** The incident: Support agent, eleven days back, early afternoon. */
const INCIDENT = { agent: "support", daysAgo: 11, from: 13, to: 17 };

/** Deterministic noise in [0, 1) from three integers. */
function hash(a: number, b: number, c: number) {
  let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

interface Cell {
  runs: number;
  errors: number;
  /** Latency summed weighted by runs, so cells can be added and divided later. */
  p95Weighted: number;
  cost: number;
}

const emptyCell = (): Cell => ({ runs: 0, errors: 0, p95Weighted: 0, cost: 0 });

function add(into: Cell, cell: Cell) {
  into.runs += cell.runs;
  into.errors += cell.errors;
  into.p95Weighted += cell.p95Weighted;
  into.cost += cell.cost;
}

/** One agent, one calendar hour. `today` anchors the trend and the incident. */
function hourCell(agentIndex: number, hourStart: Date, today: number): Cell {
  const agent = AGENT_MODELS[agentIndex];
  const dayNumber = Math.floor((hourStart.getTime() - hourStart.getTimezoneOffset() * 60_000) / DAY);
  const hour = hourStart.getHours();
  const weekday = hourStart.getDay();
  const daysAgo = today - dayNumber;

  let weightSum = 0;
  for (let h = 0; h < 24; h++) weightSum += agent.hours(h);
  const shape = agent.hours(hour) / weightSum;
  // The less an agent slows down at the weekend, the less it follows the working week at all.
  const workWeek = 1 - agent.weekend;
  const weekly =
    weekday === 0 || weekday === 6
      ? agent.weekend * (1 + (WEEKEND_SHAPE[weekday === 6 ? 0 : 1] - 1) * workWeek)
      : 1 + (WEEKDAY_SHAPE[weekday] - 1) * workWeek;
  // Days differ from each other more than the hours within one do.
  const daily = 0.9 + 0.2 * hash(agentIndex * 7 + 6, dayNumber, 97);
  const trend = 1 - agent.growth * (daysAgo / MODEL_SPAN_DAYS);
  const incident = agent.id === INCIDENT.agent && daysAgo === INCIDENT.daysAgo && hour >= INCIDENT.from && hour <= INCIDENT.to;

  const noise = (salt: number) => hash(agentIndex * 7 + salt, dayNumber, hour);
  const runs = Math.round(agent.dailyRuns * shape * weekly * daily * trend * (0.82 + 0.36 * noise(1)));
  const errors = Math.min(runs, Math.round(runs * agent.errorRate * (0.5 + noise(2)) * (incident ? 6 : 1)));
  const p50 = agent.p50 * (0.9 + 0.2 * noise(3));
  const p95 = p50 * (2.3 + 0.8 * noise(4)) * (incident ? 1.9 : 1);
  const cost = runs * agent.costPerRun * (0.94 + 0.12 * noise(5));

  return { runs, errors, p95Weighted: p95 * runs, cost };
}

export interface Point {
  /** Axis label ("Mar 3", "14:00"). */
  label: string;
  /** Tooltip label ("Mon, Mar 3", "Mar 3, 14:00"). */
  full: string;
  runs: number;
  success: number;
  p95: number;
  cost: number;
  previousRuns: number;
  previousSuccess: number;
  previousP95: number;
  previousCost: number;
}

export type Totals = Record<MetricKey, number>;

export interface AgentRow {
  id: string;
  name: string;
  runs: number;
  success: number;
  p95: number;
  cost: number;
}

export interface Report {
  range: RangeKey;
  start: Date;
  end: Date;
  points: Point[];
  totals: Totals;
  previous: Totals;
  /** Every agent for the period, busiest first, whatever the filter is. */
  agents: AgentRow[];
  /** All agents together: the table's first row. */
  allAgents: Totals;
}

const success = (cell: Cell) => (cell.runs ? (1 - cell.errors / cell.runs) * 100 : 100);
const latency = (cell: Cell) => (cell.runs ? cell.p95Weighted / cell.runs : 0);

const totalsOf = (cell: Cell): Totals => ({
  runs: cell.runs,
  success: success(cell),
  p95: latency(cell),
  cost: cell.cost,
});

const dayLabel = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
const dayFull = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" });
const hourLabel = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/**
 * The report for a range and an agent filter, as of `now`. Buckets are whole
 * hours or whole local days ending with the current one.
 */
export function buildReport(range: RangeKey, filter: AgentFilter, now: Date): Report {
  const { buckets, unit } = RANGES[range];
  const hoursPerBucket = unit === "hour" ? 1 : 24;
  // The comparison reaches back whole weeks, so a Monday is set against a Monday.
  const compareShift = unit === "day" ? Math.ceil(buckets / 7) * 7 : buckets;
  const agentIndexes = AGENT_MODELS.map((_, index) => index).filter(
    (index) => filter === "all" || AGENT_MODELS[index].id === filter,
  );

  const anchor = new Date(now);
  if (unit === "hour") anchor.setMinutes(0, 0, 0);
  else anchor.setHours(0, 0, 0, 0);
  const today = Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / DAY);

  /** Start of bucket `index`; negative indexes reach back before the period. */
  const bucketStart = (index: number) => {
    const start = new Date(anchor);
    const offset = buckets - 1 - index;
    if (unit === "hour") start.setHours(start.getHours() - offset);
    else start.setDate(start.getDate() - offset);
    return start;
  };

  const bucketCell = (agentIndex: number, index: number) => {
    const cell = emptyCell();
    const start = bucketStart(index);
    for (let h = 0; h < hoursPerBucket; h++) {
      const hourStart = new Date(start);
      hourStart.setHours(start.getHours() + h);
      add(cell, hourCell(agentIndex, hourStart, today));
    }
    return cell;
  };

  // Every agent is computed (the table always lists all of them); the charts
  // and totals only add up the ones the filter keeps.
  const perAgent = AGENT_MODELS.map((_, agentIndex) =>
    Array.from({ length: buckets }, (_, index) => bucketCell(agentIndex, index)),
  );

  const current = emptyCell();
  const previous = emptyCell();
  const points: Point[] = [];
  for (let index = 0; index < buckets; index++) {
    const cell = emptyCell();
    const before = emptyCell();
    for (const agentIndex of agentIndexes) {
      add(cell, perAgent[agentIndex][index]);
      add(before, bucketCell(agentIndex, index - compareShift));
    }
    add(current, cell);
    add(previous, before);

    const start = bucketStart(index);
    points.push({
      label: unit === "hour" ? hourLabel.format(start) : dayLabel.format(start),
      full: unit === "hour" ? `${dayLabel.format(start)}, ${hourLabel.format(start)}` : dayFull.format(start),
      runs: cell.runs,
      success: success(cell),
      p95: latency(cell),
      cost: cell.cost,
      previousRuns: before.runs,
      previousSuccess: success(before),
      previousP95: latency(before),
      previousCost: before.cost,
    });
  }

  const everyAgent = emptyCell();
  const agents = AGENT_MODELS.map((agent, agentIndex) => {
    const total = emptyCell();
    for (const cell of perAgent[agentIndex]) add(total, cell);
    add(everyAgent, total);
    return { id: agent.id, name: agent.name, ...totalsOf(total) };
  }).sort((a, b) => b.runs - a.runs);

  const end = new Date(bucketStart(buckets - 1));
  if (unit === "hour") end.setHours(end.getHours() + 1);
  return {
    range,
    start: bucketStart(0),
    end,
    points,
    totals: totalsOf(current),
    previous: totalsOf(previous),
    agents,
    allAgents: totalsOf(everyAgent),
  };
}
