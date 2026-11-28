import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { MonitorScreen } from "@/archetypes/monitor";
import { BarList } from "@/blocks/charts/bar-list";
import { Figure, type FigureDelta } from "@/blocks/charts/figure";
import { TrendChart } from "@/blocks/charts/trend-chart";
import { DataTable, type DataTableColumn } from "@/blocks/data-table/data-table";
import { METRIC_KEYS, METRICS, metricChange } from "@/examples/reports/report-metrics";
import { AGENTS, buildReport, RANGE_KEYS, RANGES, type AgentFilter, type AgentRow, type MetricKey, type Report } from "@/examples/reports/reports-data";
import { formatDateRange } from "@/lib/dates";
import { formatInteger, formatUsd } from "@/lib/format";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/ui/button";
import { Download } from "@/ui/icons";
import { SegmentedControl } from "@/ui/segmented-control";

const AGENT_IDS: AgentFilter[] = ["all", ...AGENTS.map((agent) => agent.id)];
const METRIC_OPTIONS = METRIC_KEYS.map((key) => ({ value: key, label: METRICS[key].label }));
const RANGE_OPTIONS = RANGE_KEYS.map((key) => ({ value: key, label: RANGES[key].label }));
const DEFAULTS = { range: "28d", agent: "all", metric: "runs" } as const;
/** Which way is good news, per metric. */
const GOOD: Record<MetricKey, "up" | "down"> = { runs: "up", success: "up", p95: "down", cost: "down" };

const COLUMNS: DataTableColumn<AgentRow>[] = [
  { id: "name", header: "Agent", cell: (row) => row.name, sortValue: (row) => row.name },
  { id: "runs", header: "Runs", numeric: true, cell: (row) => METRICS.runs.format(row.runs), sortValue: (row) => row.runs },
  { id: "success", header: "Success", numeric: true, cell: (row) => METRICS.success.format(row.success), sortValue: (row) => row.success },
  { id: "p95", header: "p95", numeric: true, hideBelow: "sm", cell: (row) => METRICS.p95.format(row.p95), sortValue: (row) => row.p95 },
  { id: "cost", header: "Cost", numeric: true, hideBelow: "sm", cell: (row) => METRICS.cost.format(row.cost), sortValue: (row) => row.cost },
];

/**
 * Reports: how the agents are doing over a period. The four figures, the
 * line of the one picked against the period before, what the total is made
 * of, then every agent. Pressing an agent filters the screen to it; the
 * range, the agent and the metric live in the query string, so a view can be
 * linked. The numbers are demo data (reports-data.ts): swap `buildReport`
 * for a fetch to wire real ones.
 *
 * @job        watch how the agents are doing and spot what changed
 * @archetype  monitor
 * @why        the reader comes here to check numbers, not to act on a row; in a product this is `/reports`, not `/`
 */
export default function ReportsPage() {
  const [params, setParams] = useSearchParams();
  const range = pick(params.get("range"), RANGE_KEYS, DEFAULTS.range);
  const agent = pick(params.get("agent"), AGENT_IDS, DEFAULTS.agent);
  const metric = pick(params.get("metric"), METRIC_KEYS, DEFAULTS.metric);

  const setParam = (key: keyof typeof DEFAULTS, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value === DEFAULTS[key]) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );

  // One clock for the page view: the report does not shift under the reader.
  const [now] = useState(() => new Date());
  const report = useMemo(() => buildReport(range, agent, now), [range, agent, now]);
  const meta = METRICS[metric];
  const agentName = AGENTS.find((option) => option.id === agent)?.name ?? "All agents";
  const period = range === "24h" ? "Last 24 hours" : formatDateRange(report.start, report.end);
  const toggleAgent = (id: string) => setParam("agent", id === agent ? "all" : id);

  return (
    <>
      <ScreenHeader
        description={`Demo data · ${agentName} · ${period}`}
        actions={
          <Button aria-label="Export CSV" onClick={() => downloadCsv(report, agent)}>
            <Download />
            <span className="max-sm:hidden">Export</span>
          </Button>
        }
      />
      <MonitorScreen
        controls={
          <>
            <SegmentedControl label="Time range" value={range} onChange={(value) => setParam("range", value)} options={RANGE_OPTIONS} />
            <SegmentedControl label="Metric" value={metric} onChange={(value) => setParam("metric", value)} options={METRIC_OPTIONS} className="ml-auto max-sm:ml-0" />
          </>
        }
        vitals={METRIC_KEYS.map((key) => (
          <Figure
            key={key}
            label={METRICS[key].label}
            value={METRICS[key].format(report.totals[key])}
            delta={delta(key, report)}
            hint={METRICS[key].hint}
            trend={report.points.map((point) => point[METRICS[key].current])}
          />
        ))}
        primary={
          <TrendChart
            title={`${meta.label} · ${agentName}`}
            label={`${meta.label} for ${agentName}, ${period}, against the period before`}
            data={report.points.map((point) => ({ label: point.label, title: point.full, current: point[meta.current], previous: point[meta.previous] }))}
            series={[
              { key: "current", label: `Last ${RANGES[range].noun}` },
              { key: "previous", label: `Previous ${RANGES[range].noun}`, comparison: true },
            ]}
            formatValue={meta.format}
            formatTick={meta.axis}
            baseline={meta.baseline}
            ceiling={meta.ceiling}
            height="lg"
            empty={{ title: "No runs in this period", description: "Try a longer range or another agent." }}
          />
        }
        breakdowns={
          <>
            <BarList
              title="Runs by agent"
              label="Runs by agent"
              items={report.agents.map((row) => ({ id: row.id, label: row.name, value: row.runs }))}
              formatValue={formatInteger}
              share
              selectedId={agent === "all" ? null : agent}
              onSelect={toggleAgent}
            />
            <BarList
              title="Cost by agent"
              label="Cost by agent"
              items={report.agents.map((row) => ({ id: row.id, label: row.name, value: row.cost }))}
              formatValue={(value) => formatUsd(value)}
              share
              selectedId={agent === "all" ? null : agent}
              onSelect={toggleAgent}
            />
          </>
        }
        detail={
          <DataTable
            label="Agents"
            columns={COLUMNS}
            rows={report.agents}
            getRowId={(row) => row.id}
            activeId={agent === "all" ? undefined : agent}
            onRowOpen={(row) => toggleAgent(row.id)}
            defaultSort={{ columnId: "runs", direction: "desc" }}
          />
        }
      />
    </>
  );
}

/** This period against the one before, with which way it went and whether that is good. */
function delta(key: MetricKey, report: Report): FigureDelta | undefined {
  const text = metricChange(key, report.totals, report.previous);
  if (text === null) return undefined;
  const change = report.totals[key] - report.previous[key];
  const flat = /^0/.test(text);
  return { text, direction: flat ? "flat" : change > 0 ? "up" : "down", good: GOOD[key] };
}

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** The plotted series as a CSV file, one row per bucket. */
function downloadCsv(report: Report, agent: AgentFilter) {
  const header = ["period", "runs", "success_rate_pct", "p95_ms", "cost_usd"];
  const rows = report.points.map((point) => [`"${point.full}"`, point.runs, point.success.toFixed(2), Math.round(point.p95), point.cost.toFixed(2)].join(","));
  const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `report-${report.range}-${agent}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
