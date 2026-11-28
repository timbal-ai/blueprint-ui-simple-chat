import { useState } from "react";

import { BarChart } from "@/blocks/charts/bar-chart";
import { BarList } from "@/blocks/charts/bar-list";
import type { ChartPoint } from "@/blocks/charts/chart-parts";
import { Figure } from "@/blocks/charts/figure";
import { TrendChart } from "@/blocks/charts/trend-chart";
import type { Demo } from "@/gallery/demo";
import { addDays, formatLongDay, formatShortDate } from "@/lib/dates";
import { formatCompact, formatInteger, formatPercent, formatSeconds } from "@/lib/format";

const START = new Date(2026, 10, 1);
/** A repeatable wobble, so captures do not change between runs. */
const wave = (index: number, base: number, swing: number) => Math.round(base + swing * Math.sin(index / 2.3) + (swing / 2) * Math.cos(index * 1.7));

const DAYS: ChartPoint[] = Array.from({ length: 28 }, (_, index) => {
  const day = addDays(START, index);
  return {
    label: formatShortDate(day),
    title: formatLongDay(day),
    current: wave(index, 1180 + index * 14, 160) - (index === 17 || index === 18 ? 520 : 0),
    previous: wave(index + 9, 1050 + index * 6, 140),
    web: wave(index, 620 + index * 9, 90),
    api: wave(index + 4, 410 + index * 4, 70),
    batch: wave(index + 11, 180, 60),
  };
});

const TEAMS: ChartPoint[] = ["Support", "Sales", "Billing", "Onboarding", "Success"].map((label, index) => ({
  label,
  opened: 140 - index * 17 + (index % 2) * 22,
  closed: 118 - index * 13 + (index % 3) * 9,
  waiting: 22 + index * 4,
}));

const SOURCES = [
  { id: "web", label: "Web app", value: 18420 },
  { id: "api", label: "API", value: 12980 },
  { id: "batch", label: "Batch jobs", value: 5210 },
  { id: "slack", label: "Slack", value: 3140 },
  { id: "email", label: "Email", value: 1620 },
  { id: "voice", label: "Voice", value: 880 },
  { id: "other", label: "Other", value: 310 },
  { id: "tests", label: "Test runs", value: 120 },
];

function Breakdown() {
  const [selected, setSelected] = useState<string | null>("api");
  return (
    <div className="max-w-md">
      <BarList label="Runs by source" items={SOURCES} formatValue={formatInteger} share selectedId={selected} onSelect={(id) => setSelected(id === selected ? null : id)} />
    </div>
  );
}

const demo: Demo = {
  title: "Charts",
  summary: "How a number moves, compares and splits: TrendChart, BarChart, BarList, Figure.",
  states: [
    {
      id: "trend",
      label: "TrendChart: 28 days against the previous period, one annotation",
      render: () => (
        <TrendChart
          label="Runs per day, last 28 days against the 28 before"
          data={DAYS}
          series={[
            { key: "current", label: "Last 28 days" },
            { key: "previous", label: "Previous 28 days", comparison: true },
          ]}
          formatValue={formatInteger}
          formatTick={formatCompact}
          annotations={[{ at: DAYS[17].label, to: DAYS[18].label, label: "Outage" }]}
        />
      ),
    },
    {
      id: "trend-multi",
      label: "TrendChart: several series, area",
      render: () => (
        <TrendChart
          label="Runs per day by source"
          variant="area"
          height="sm"
          data={DAYS}
          series={[
            { key: "web", label: "Web app" },
            { key: "api", label: "API" },
            { key: "batch", label: "Batch jobs" },
          ]}
          formatValue={formatInteger}
        />
      ),
    },
    {
      id: "bars",
      label: "BarChart: grouped",
      render: () => (
        <BarChart
          label="Tickets opened and closed by team"
          data={TEAMS}
          series={[
            { key: "opened", label: "Opened" },
            { key: "closed", label: "Closed" },
          ]}
          formatValue={formatInteger}
        />
      ),
    },
    {
      id: "bars-stacked",
      label: "BarChart: stacked, horizontal",
      render: () => (
        <BarChart
          label="Tickets by team and state"
          orientation="horizontal"
          stacked
          height="sm"
          data={TEAMS}
          series={[
            { key: "closed", label: "Closed" },
            { key: "waiting", label: "Waiting" },
          ]}
          formatValue={formatInteger}
        />
      ),
    },
    { id: "bar-list", label: "BarList: a ranked breakdown that filters", render: () => <Breakdown /> },
    {
      id: "figures",
      label: "Figure: good, bad and neutral change",
      render: () => (
        <div className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
          <Figure
            label="Runs"
            value={formatInteger(38420)}
            delta={{ text: "12.4%", direction: "up", good: "up" }}
            context="vs previous 28 days"
            trend={DAYS.map((day) => Number(day.current))}
            hint="Every run that started in the period, whatever its outcome."
          />
          <Figure
            label="Median reply time"
            value={formatSeconds(4800)}
            delta={{ text: "0.6 s", direction: "up", good: "down" }}
            context="vs previous 28 days"
            trend={DAYS.map((day) => Number(day.api))}
          />
          <Figure label="Share from the API" value={formatPercent(33.8)} delta={{ text: "1.1 pts", direction: "down" }} context="vs previous 28 days" trend={DAYS.map((day) => Number(day.batch))} />
        </div>
      ),
    },
    {
      id: "loading",
      label: "Loading",
      render: () => (
        <div className="flex flex-col gap-6">
          <div className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
            <Figure label="Runs" value="" loading />
            <Figure label="Median reply time" value="" loading />
            <Figure label="Share from the API" value="" loading />
          </div>
          <TrendChart label="Runs per day" data={[]} series={[{ key: "current", label: "Runs" }]} loading />
        </div>
      ),
    },
    { id: "empty", label: "Empty", render: () => <TrendChart label="Runs per day" data={[]} series={[{ key: "current", label: "Runs" }]} /> },
    {
      id: "error",
      label: "Error",
      render: () => (
        <BarChart label="Tickets by team" data={[]} series={[{ key: "opened", label: "Opened" }]} error={{ message: "The report could not be loaded.", onRetry: () => undefined }} />
      ),
    },
  ],
};

export default demo;
