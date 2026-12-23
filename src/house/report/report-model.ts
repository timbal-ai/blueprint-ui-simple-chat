import { collate } from "@/house/format";
import { periodFromParam, previousPeriod, type Period, type PeriodBounds, type PeriodPreset } from "@/house/time/period";
import { urlChoice, urlFlag, urlList, urlLists, urlOptional, urlText, type UrlSchema } from "@/lib/use-url-state";

/**
 * A report, declared as data. The API's rows become `facts` (one per day and
 * whatever else they are split by); a report says what can be measured on
 * them (`metrics`), what they can be laid out and split by (`dimensions`) and
 * which dimensions narrow them (`filters`). The page computes everything else:
 * the period, the comparison, the chart's series and the table's rows.
 */
export interface ReportMetric<F> {
  id: string;
  label: string;
  /** Metrics on one scale share the chart: "$", "%", "units", "h". */
  scale: string;
  /** The value over a group of facts. `days` is how many days the group spans, for a daily average. */
  value: (facts: F[], days: number) => number;
  format: (value: number) => string;
  /** A short form for the chart's axis. Defaults to `format`. */
  formatAxis?: (value: number) => string;
  /** A running total means something (a sum, not a share). */
  cumulative?: boolean;
  /** The top of the scale when it has one (a share: 1). */
  max?: number;
  /** How the figure over the whole period reads: "in total" or "on average". */
  summary: "total" | "average";
}

export interface ReportDimension<F> {
  id: string;
  /** "Day", "Region". */
  label: string;
  /** "days", "regions": the table's foot counts them. */
  plural: string;
  /** `time` draws as a line, one point per day; `category` as bars, one per value. */
  kind: "time" | "category";
  key: (fact: F) => string;
  /** A key in words, for the table ("Mon, Dec 14", "North"). */
  name: (key: string) => string;
  /** A key on the chart's axis ("Dec 14"). Defaults to `name`. */
  short?: (key: string) => string;
  /** How a category's values line up: by the chart's metric, the largest first (the default), or by key (years). */
  order?: "value" | "key";
}

export interface ReportDataset<F> {
  /** The day a fact belongs to. With it, the report has a period and can compare with the one before. */
  day?: (fact: F) => string;
  metrics: ReportMetric<F>[];
  dimensions: ReportDimension<F>[];
  /** Dimensions that narrow the facts, as pills. One with fewer than two values is not offered. */
  filters?: string[];
}

export type ReportChart = "line" | "bars";

/** What a report shows: everything a person can change, as the address keeps it. */
export interface ReportState {
  /** A preset's id or `from..to`; ignored by a report without days. */
  period: string;
  compare: boolean;
  /** In the order they were picked: the first is the chart's. */
  metrics: string[];
  dim: string;
  /** A second dimension that splits the chart's metric into one series per value. */
  split: string | null;
  chart: ReportChart;
  cumulative: boolean;
  filters: Record<string, string[]>;
}

/** How a report's state is written in the address: `?period=7d&metrics=revenue,orders&dim=day&chart=bars`. */
export const REPORT_PARAMS: UrlSchema<ReportState> = {
  period: urlText("period"),
  compare: urlFlag("compare"),
  metrics: urlList("metrics"),
  dim: urlText("dim"),
  split: urlOptional("split"),
  chart: urlChoice("chart", ["line", "bars"] as const),
  cumulative: urlFlag("cumulative"),
  filters: urlLists("filters"),
};

/** A state the dataset can draw: unknown metrics and dimensions (an old link, a hand-typed address) fall back to the report's own. */
export function sanitize<F>(dataset: ReportDataset<F>, state: ReportState, defaults: ReportState): ReportState {
  const metrics = state.metrics.filter((id, index, all) => all.indexOf(id) === index && dataset.metrics.some((item) => item.id === id));
  const known = (id: string | null) => id !== null && dataset.dimensions.some((item) => item.id === id);
  return {
    ...state,
    metrics: metrics.length ? metrics : defaults.metrics,
    dim: known(state.dim) ? state.dim : defaults.dim,
    split: known(state.split) && state.split !== state.dim ? state.split : null,
  };
}

export interface ReportPoint {
  key: string;
  name: string;
  short: string;
  values: Record<string, number>;
  /** The same metrics in the period before: by position for days (the first day against the first), by key otherwise. */
  previous: Record<string, number | null>;
  /** The chart's metric per value of the split. */
  split: Record<string, number>;
}

export interface ReportResult {
  points: ReportPoint[];
  totals: Record<string, number>;
  previousTotals: Record<string, number> | null;
  /** The split's values, the largest first. */
  splitKeys: { key: string; name: string }[];
  /** Whether the period has any facts at all. */
  empty: boolean;
}

const distinct = <T>(items: T[]) => [...new Set(items)];

/** The values a dimension takes in the facts, in words, for a filter or a split. */
export function valuesOf<F>(dimension: ReportDimension<F>, facts: F[]) {
  return distinct(facts.map(dimension.key))
    .map((key) => ({ key, name: dimension.name(key) }))
    .sort((a, b) => collate(a.name, b.name));
}

/** The facts inside a period. */
function factsIn<F>(dataset: ReportDataset<F>, facts: F[], period: Period | null): F[] {
  const day = dataset.day;
  if (!day || !period) return facts;
  return facts.filter((fact) => {
    const value = day(fact);
    return value >= period.from && value <= period.to;
  });
}

/** The facts the filters keep. */
export function narrowed<F>(dataset: ReportDataset<F>, facts: F[], filters: Record<string, string[]>): F[] {
  const active = Object.entries(filters).filter(([id, values]) => values.length && dataset.dimensions.some((item) => item.id === id));
  if (!active.length) return facts;
  return facts.filter((fact) =>
    active.every(([id, values]) => {
      const dimension = dataset.dimensions.find((item) => item.id === id)!;
      return values.includes(dimension.key(fact));
    }),
  );
}

/** Everything the chart and the table draw, from the facts and the state. */
export function computeReport<F>(dataset: ReportDataset<F>, all: F[], state: ReportState, period: Period | null): ReportResult {
  const metrics = state.metrics.map((id) => dataset.metrics.find((item) => item.id === id)).filter((item): item is ReportMetric<F> => Boolean(item));
  const dim = dataset.dimensions.find((item) => item.id === state.dim) ?? dataset.dimensions[0];
  const split = state.split ? dataset.dimensions.find((item) => item.id === state.split && item.id !== dim.id) : undefined;
  const facts = narrowed(dataset, all, state.filters);
  const current = factsIn(dataset, facts, period);
  const before = state.compare && period && dataset.day ? factsIn(dataset, facts, previousPeriod(period)) : null;
  const daysOf = (group: F[]) => (dataset.day ? Math.max(1, distinct(group.map(dataset.day)).length) : 1);
  const measure = (group: F[]) => Object.fromEntries(metrics.map((metric) => [metric.id, group.length ? metric.value(group, daysOf(group)) : 0]));

  const groups = new Map<string, F[]>();
  for (const fact of current) groups.set(dim.key(fact), [...(groups.get(dim.key(fact)) ?? []), fact]);
  const previousGroups = new Map<string, F[]>();
  for (const fact of before ?? []) previousGroups.set(dim.key(fact), [...(previousGroups.get(dim.key(fact)) ?? []), fact]);

  const chartMetric = metrics[0];
  let keys = [...groups.keys()];
  if (dim.kind === "time" || dim.order === "key") keys.sort();
  else keys = keys.sort((a, b) => (chartMetric ? chartMetric.value(groups.get(b)!, daysOf(groups.get(b)!)) - chartMetric.value(groups.get(a)!, daysOf(groups.get(a)!)) : collate(a, b)));
  const previousKeys = [...previousGroups.keys()].sort();

  const splitKeys = split && chartMetric
    ? distinct(current.map(split.key))
        .map((key) => ({ key, name: split.name(key), total: chartMetric.value(current.filter((fact) => split.key(fact) === key), daysOf(current.filter((fact) => split.key(fact) === key))) }))
        .sort((a, b) => b.total - a.total)
        .map(({ key, name }) => ({ key, name }))
    : [];

  const points: ReportPoint[] = keys.map((key, index) => {
    const group = groups.get(key)!;
    const previousKey = dim.kind === "time" ? previousKeys[index] : key;
    const previousGroup = previousKey ? previousGroups.get(previousKey) : undefined;
    return {
      key,
      name: dim.name(key),
      short: (dim.short ?? dim.name)(key),
      values: measure(group),
      previous: Object.fromEntries(metrics.map((metric) => [metric.id, previousGroup ? metric.value(previousGroup, daysOf(previousGroup)) : null])),
      split: Object.fromEntries(
        splitKeys.map(({ key: part }) => {
          const slice = group.filter((fact) => split!.key(fact) === part);
          return [part, slice.length && chartMetric ? chartMetric.value(slice, daysOf(slice)) : 0];
        }),
      ),
    };
  });

  if (state.cumulative && dim.kind === "time") {
    for (const metric of metrics.filter((item) => item.cumulative)) {
      let sum = 0;
      let earlier = 0;
      for (const point of points) {
        sum += point.values[metric.id];
        point.values[metric.id] = sum;
        const previous = point.previous[metric.id];
        if (previous !== null) point.previous[metric.id] = earlier += previous;
      }
    }
    if (chartMetric?.cumulative) {
      const sums: Record<string, number> = {};
      for (const point of points) for (const { key } of splitKeys) point.split[key] = sums[key] = (sums[key] ?? 0) + point.split[key];
    }
  }

  return {
    points,
    totals: measure(current),
    previousTotals: before ? measure(before) : null,
    splitKeys,
    empty: current.length === 0,
  };
}

/** The first and last day the facts cover; `null` for a report without days, or with no facts. */
export function boundsOf<F>(dataset: ReportDataset<F>, facts: F[]): PeriodBounds | null {
  const day = dataset.day;
  if (!day || !facts.length) return null;
  const days = facts.map(day).sort();
  return { min: days[0], max: days[days.length - 1] };
}

/** The period the address names; else the report's own; else every day there is. */
export function resolvePeriod(param: string, fallback: string, presets: PeriodPreset[], today: string, bounds: PeriodBounds): Period {
  return periodFromParam(param, presets, today, bounds) ?? periodFromParam(fallback, presets, today, bounds) ?? { from: bounds.min, to: bounds.max };
}

/** The share a figure moved against the one before, or `null` when there is nothing to compare. */
export function change(now: number, before: number | null | undefined): number | null {
  return before ? (now - before) / Math.abs(before) : null;
}