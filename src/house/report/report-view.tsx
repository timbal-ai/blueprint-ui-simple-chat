import { useMemo, type ReactNode } from "react";

import { pctMoved } from "@/house/format";
import { ControlList, ControlSection } from "@/house/layout/control-list";
import { TablePanel } from "@/house/list/table-panel";
import { words } from "@/house/locale";
import { canCompare, formatPeriod, PERIOD_PRESETS, periodToParam, presetsWithin, previousPeriod } from "@/house/time/period";
import { PeriodPicker } from "@/house/time/period-picker";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import type { DataTableColumn } from "@/house/controls/data-table";
import { EmptyState } from "@/stacks/ui/empty-state";
import { Select } from "@/house/controls/select";
import { Switch } from "@/stacks/ui/switch";

import { PillMenu } from "./pill-menu";
import { ReportChart, type ReportSeries } from "./report-chart";
import { ReportFrame } from "./report-frame";
import { boundsOf, change, computeReport, resolvePeriod, valuesOf, type ReportDataset, type ReportPoint, type ReportState } from "./report-model";

const CHART_MAX = 10;
const say = words.report;

/**
 * A report, explored: the pills (the period, the comparison, the filters), the
 * chart over its table and the column of controls, all computed from the
 * report's facts and one state object that the page keeps in the address.
 * Every control changes the chart and the table at once.
 *
 * It knows nothing of what is measured: the dataset says it (`ReportDataset`).
 * `start` is what leads the pill row (the saved views); `defaultPeriod` is the
 * period the report opens on when the address names none the data has.
 */
export function ReportView<F>({
  dataset,
  facts,
  state,
  onChange,
  today,
  defaultPeriod,
  start,
}: {
  dataset: ReportDataset<F>;
  facts: F[];
  state: ReportState;
  onChange: (next: ReportState) => void;
  today: string;
  defaultPeriod: string;
  start?: ReactNode;
}) {
  const bounds = useMemo(() => boundsOf(dataset, facts), [dataset, facts]);
  const presets = useMemo(() => (bounds ? presetsWithin(PERIOD_PRESETS, today, bounds) : []), [bounds, today]);
  const period = bounds ? resolvePeriod(state.period, defaultPeriod, presets, today, bounds) : null;
  const comparable = Boolean(period && bounds && canCompare(period, bounds));
  const set = (patch: Partial<ReportState>) => onChange({ ...state, ...patch });

  const dim = dataset.dimensions.find((item) => item.id === state.dim) ?? dataset.dimensions[0];
  const time = dim.kind === "time";
  const offered = useMemo(() => dataset.dimensions.filter((item) => valuesOf(item, facts).length >= 2), [dataset, facts]);
  const splits = time ? offered.filter((item) => item.kind === "category") : [];
  const split = state.split ? splits.find((item) => item.id === state.split) : undefined;
  const compare = state.compare && comparable && !split;
  const effective: ReportState = { ...state, dim: dim.id, split: split?.id ?? null, compare, cumulative: state.cumulative && time, chart: time ? state.chart : "bars" };

  const result = computeReport(dataset, facts, effective, period);
  const metrics = effective.metrics.map((id) => dataset.metrics.find((item) => item.id === id)!).filter(Boolean);
  const main = metrics[0];
  const drawn = split ? [main] : metrics.filter((metric) => metric.scale === main.scale);
  const before = period && compare ? previousPeriod(period) : null;

  // A long list of names draws only its largest values: their names fit under the bars, and the table has them all.
  const capped = !time && result.points.length > CHART_MAX && result.points.some((point) => point.short.length > 6);
  const charted = capped ? result.points.slice(0, CHART_MAX) : result.points;
  const labels = charted.map((point) => point.short);
  const series: ReportSeries[] = split
    ? result.splitKeys.map(({ key, name }) => ({ id: key, label: name, values: charted.map((point) => point.split[key] ?? 0) }))
    : drawn.map((metric) => {
        const previous = charted.map((point) => point.previous[metric.id]);
        const known = previous.findIndex((value) => value === null);
        return {
          id: metric.id,
          label: metric.label,
          values: charted.map((point) => point.values[metric.id]),
          previous: compare ? (previous.slice(0, known === -1 ? undefined : known) as number[]) : undefined,
        };
      });
  const moved = result.previousTotals ? change(result.totals[main.id], result.previousTotals[main.id]) : null;
  const summary = [
    `${(main.formatAxis ?? main.format)(result.totals[main.id])} ${main.summary === "total" ? say.inTotal : say.onAverage}`,
    moved !== null && before ? `${pctMoved(moved)} ${say.versus(formatPeriod(before, today))}` : null,
    capped ? say.largest(CHART_MAX) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  /* ── the table: the same numbers the chart draws, one row per point ── */
  const columns = ((): DataTableColumn<ReportPoint>[] => {
    const first: DataTableColumn<ReportPoint> = {
      id: "key",
      header: dim.label,
      // Held at the left while the numbers scroll under it.
      className: "sticky left-0 z-1 bg-card",
      sortValue: (point) => (time ? point.key : point.name),
      cell: (point) => <span className="whitespace-nowrap text-ink">{point.name}</span>,
    };
    if (split) {
      return [
        first,
        { id: main.id, header: main.label, numeric: true, sortValue: (point) => point.values[main.id], cell: (point) => <span className="font-medium tabular-nums">{main.format(point.values[main.id])}</span> },
        ...result.splitKeys.map(({ key, name }) => ({
          id: `split-${key}`,
          header: name,
          numeric: true,
          sortValue: (point: ReportPoint) => point.split[key] ?? 0,
          cell: (point: ReportPoint) => <span className="tabular-nums text-ink-secondary">{main.format(point.split[key] ?? 0)}</span>,
        })),
      ];
    }
    return [
      first,
      ...metrics.flatMap((metric) => [
        { id: metric.id, header: metric.label, numeric: true, sortValue: (point: ReportPoint) => point.values[metric.id], cell: (point: ReportPoint) => <span className="tabular-nums text-ink">{metric.format(point.values[metric.id])}</span> },
        ...(compare
          ? [
              {
                id: `${metric.id}-before`,
                header: metrics.length > 1 ? say.previousOf(metric.label) : say.previous,
                numeric: true,
                sortValue: (point: ReportPoint) => point.previous[metric.id] ?? -Infinity,
                cell: (point: ReportPoint) => {
                  const value = point.previous[metric.id];
                  return <span className="tabular-nums text-ink-tertiary">{value === null ? "—" : metric.format(value)}</span>;
                },
              },
            ]
          : []),
      ]),
    ];
  })();

  /* ── the pills ── */
  const filterPills = (dataset.filters ?? [])
    .map((id) => dataset.dimensions.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((dimension) => {
      const values = valuesOf(dimension, facts);
      if (values.length < 2) return null;
      const picked = state.filters[dimension.id] ?? [];
      const label = !picked.length ? say.filterAll(dimension.label) : picked.length === 1 ? `${dimension.label}: ${dimension.name(picked[0])}` : `${dimension.label}: ${picked.length}`;
      return (
        <PillMenu
          key={dimension.id}
          label={label}
          triggerLabel={dimension.label}
          width={260}
          value={picked}
          onValueChange={(next) => set({ filters: { ...state.filters, [dimension.id]: next } })}
          groups={[{ items: values.map((value) => ({ id: value.key, label: value.name, checkbox: true })) }]}
          footer={
            picked.length ? (
              <Button variant="ghost" size="xs" onClick={() => set({ filters: { ...state.filters, [dimension.id]: [] } })}>
                {say.clearFilter}
              </Button>
            ) : undefined
          }
        />
      );
    });

  const pills = (
    <>
      {start}
      {period && bounds ? (
        <PeriodPicker value={period} bounds={bounds} presets={presets} today={today} onChange={(next) => set({ period: periodToParam(next, presets, today, bounds.max) })} />
      ) : null}
      {period && comparable && !split ? (
        <PillMenu
          label={compare && before ? say.comparedTo(formatPeriod(before, today)) : say.noComparison}
          triggerLabel={say.comparison}
          width={260}
          groups={[
            {
              items: [
                { id: "previous", label: say.previousPeriod, description: formatPeriod(previousPeriod(period), today), onSelect: () => set({ compare: true }) },
                { id: "none", label: say.noComparison, onSelect: () => set({ compare: false }) },
              ],
            },
          ]}
        />
      ) : null}
      {filterPills}
    </>
  );

  /* ── the controls ── */
  const toggleMetric = (id: string, on: boolean) => {
    const next = on ? [...state.metrics.filter((item) => item !== id), id] : state.metrics.filter((item) => item !== id);
    if (next.length) set({ metrics: next });
  };
  const canAccumulate = time && main.cumulative;

  const controls = (inSheet: boolean) => (
    <ControlList bare={inSheet} label={say.controlsLabel}>
      <ControlSection title={say.metrics}>
        {dataset.metrics.map((metric) => {
          const on = state.metrics.includes(metric.id);
          const onChart = drawn.some((item) => item.id === metric.id);
          const where = !on || onChart ? undefined : split ? say.onlyUnsplit : say.onlyInTable;
          return (
            <Checkbox
              key={metric.id}
              size="sm"
              checked={on}
              disabled={on && state.metrics.length === 1}
              onCheckedChange={(next) => toggleMetric(metric.id, next)}
              label={metric.label}
              description={where}
            />
          );
        })}
      </ControlSection>
      {offered.length > 1 || splits.length ? (
        <ControlSection title={say.dimension}>
          {offered.length > 1 ? (
            <Select
              size="sm"
              aria-label={say.dimension}
              value={dim.id}
              onValueChange={(id) => set({ dim: id, split: null })}
              options={offered.map((item) => ({ value: item.id, label: item.label }))}
            />
          ) : null}
          {splits.length ? (
            <Select
              size="sm"
              aria-label={say.split}
              value={split?.id ?? ""}
              onValueChange={(id) => set({ split: id || null })}
              options={[{ value: "", label: say.noSplit }, ...splits.map((item) => ({ value: item.id, label: say.by(item.label) }))]}
            />
          ) : null}
        </ControlSection>
      ) : null}
      {time ? (
        <ControlSection title={say.chart}>
          <Select
            size="sm"
            aria-label={say.chart}
            value={effective.chart}
            onValueChange={(chart) => set({ chart: chart === "bars" ? "bars" : "line" })}
            options={[
              { value: "line", label: say.line },
              { value: "bars", label: say.bars },
            ]}
          />
          {canAccumulate ? <Switch size="sm" side="left" label={say.cumulative} checked={state.cumulative} onCheckedChange={(cumulative) => set({ cumulative })} /> : null}
        </ControlSection>
      ) : null}
    </ControlList>
  );

  const narrowedBy = Object.values(state.filters).some((values) => values.length);

  return (
    <ReportFrame pills={pills} controls={controls}>
      {result.empty ? (
        <EmptyState
          variant="no-results"
          title={narrowedBy ? say.nothingFiltered : say.nothingInPeriod}
          primaryAction={
            narrowedBy
              ? { label: say.clearFilters, onClick: () => set({ filters: {} }) }
              : bounds
                ? { label: say.everyDay, onClick: () => set({ period: `${bounds.min}..${bounds.max}` }) }
                : undefined
          }
          className="mx-auto"
        />
      ) : (
        <>
          <ReportChart
            title={split ? say.splitBy(main.label, split.label) : main.label}
            summary={summary}
            chart={effective.chart}
            labels={labels}
            series={series}
            compare={compare}
            onCompareChange={(next) => set({ compare: next })}
            format={main.format}
            formatAxis={main.formatAxis}
            max={main.max}
          />
          <TablePanel
            key={`${dim.id}-${split?.id ?? ""}`}
            id={`report-${dim.id}`}
            title={say.by(dim.label)}
            itemLabel={dim.plural}
            itemOne={dim.label.toLowerCase()}
            columns={columns}
            rows={result.points}
            getRowId={(point) => point.key}
            pageSize={31}
            defaultSort={time || dim.order === "key" ? { id: "key", dir: "asc" } : { id: main.id, dir: "desc" }}
          />
        </>
      )}
    </ReportFrame>
  );
}
