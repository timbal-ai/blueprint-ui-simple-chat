import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { Download } from "@/ui/icons";
import { PageHeader } from "@/shell/page-header";
import { AgentsTable } from "@/examples/reports/agents-table";
import { TrendChart } from "@/examples/reports/trend-chart";
import { SegmentedControl } from "@/ui/segmented-control";
import { Button } from "@/ui/button";
import { METRIC_KEYS, METRICS } from "@/examples/reports/report-metrics";
import { AGENTS, buildReport, RANGE_KEYS, RANGES, type AgentFilter, type Report } from "@/examples/reports/reports-data";

const AGENT_IDS: AgentFilter[] = ["all", ...AGENTS.map((agent) => agent.id)];
const METRIC_OPTIONS = METRIC_KEYS.map((key) => ({ value: key, label: METRICS[key].label }));
const RANGE_OPTIONS = RANGE_KEYS.map((key) => ({ value: key, label: RANGES[key].label }));
const DEFAULTS = { range: "28d", agent: "all", metric: "runs" } as const;
const dayFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });

/**
 * Reports: how the agents are doing over a period. One question at a time:
 * pick a metric and a range, read the figure and its line against the period
 * before, then the table, which carries every metric for every agent and is
 * also the filter (press a row).
 *
 * The range, the agent and the metric live in the query string, so a view can
 * be linked. The numbers are demo data (lib/reports-data.ts) and the header
 * says so; swap `buildReport` for a fetch to wire the real ones.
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
  const agentName = AGENTS.find((option) => option.id === agent)?.name ?? "All agents";
  const period =
    range === "24h" ? "Last 24 hours" : `${dayFormat.format(report.start)} – ${dayFormat.format(report.end)}`;

  return (
    <div data-page-scroll className="flex-1 overflow-y-auto">
      <PageHeader
        description={`Demo data · ${period}`}
        actions={
          <Button aria-label="Export CSV" onClick={() => downloadCsv(report, agent)}>
            <Download />
            <span className="max-sm:hidden">Export</span>
          </Button>
        }
      />

      <div className="mx-auto flex w-full max-w-(--sheet-max) flex-col gap-6 px-(--sheet-pad) pt-2 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedControl
            label="Metric"
            value={metric}
            onChange={(value) => setParam("metric", value)}
            options={METRIC_OPTIONS}
          />
          <SegmentedControl
            label="Time range"
            value={range}
            onChange={(value) => setParam("range", value)}
            options={RANGE_OPTIONS}
          />
        </div>

        {report.totals.runs === 0 ? (
          <div className="flex flex-col items-center gap-1 py-20 text-center">
            <p className="font-medium text-ink">No runs in this period</p>
            <p className="text-ink-secondary">Try a longer range or another agent.</p>
          </div>
        ) : (
          <TrendChart report={report} metric={metric} subject={agentName} />
        )}

        <AgentsTable report={report} selected={agent} onSelect={(value) => setParam("agent", value)} />
      </div>
    </div>
  );
}

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** The plotted series as a CSV file, one row per bucket. */
function downloadCsv(report: Report, agent: AgentFilter) {
  const header = ["period", "runs", "success_rate_pct", "p95_ms", "cost_usd"];
  const rows = report.points.map((point) =>
    [`"${point.full}"`, point.runs, point.success.toFixed(2), Math.round(point.p95), point.cost.toFixed(2)].join(","),
  );
  const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `report-${report.range}-${agent}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
