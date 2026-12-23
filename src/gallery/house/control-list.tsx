import { useState } from "react";

import { num } from "@/house/format";
import { ControlList, ControlSection } from "@/house/layout/control-list";
import { Panel } from "@/house/layout/panel";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { GroupedBar } from "@/stacks/ui/grouped-bar";
import { MultiLine, type LineSeries } from "@/house/controls/multi-line";
import { Select } from "@/house/controls/select";
import { Switch } from "@/stacks/ui/switch";

const WEEKS = ["Oct 26", "Nov 2", "Nov 9", "Nov 16", "Nov 23", "Nov 30", "Dec 7", "Dec 14"];

const METRICS: LineSeries[] = [
  { id: "opened", label: "Opened", values: [142, 151, 138, 160, 171, 158, 176, 183], previous: [128, 133, 141, 137, 149, 152, 147, 160] },
  { id: "solved", label: "Solved", values: [131, 148, 140, 152, 160, 162, 168, 179], previous: [120, 127, 136, 131, 140, 146, 144, 151] },
  { id: "reopened", label: "Reopened", values: [14, 11, 16, 12, 18, 13, 15, 12], previous: [17, 15, 14, 16, 13, 15, 17, 14] },
];

const CHARTS = [
  { value: "line", label: "Line" },
  { value: "bars", label: "Bars" },
];

const ALL = METRICS.map((metric) => metric.id);

/**
 * The column of settings beside a chart: which metrics it draws (the last
 * one cannot be unticked), lines or bars, and the previous period, which
 * only lines can show. The chart's own legend and the checkboxes move
 * together. On a narrow page the column drops under the chart.
 */
export default function ControlListSample() {
  const [shown, setShown] = useState(ALL);
  const [chart, setChart] = useState("line");
  const [compare, setCompare] = useState(false);
  const hidden = ALL.filter((id) => !shown.includes(id));
  const drawn = METRICS.filter((metric) => shown.includes(metric.id));

  const toggle = (id: string, on: boolean) => setShown(on ? ALL.filter((item) => item === id || shown.includes(item)) : shown.filter((item) => item !== id));

  return (
    <div className="flex flex-col gap-4 @3xl/page:flex-row @3xl/page:items-start">
      <div className="min-w-0 flex-1">
        {chart === "line" ? (
          <MultiLine
            className="max-w-none!"
            title="Tickets by week"
            description="Last 8 weeks"
            series={METRICS}
            labels={WEEKS}
            hidden={hidden}
            onHiddenChange={(next) => setShown(ALL.filter((id) => !next.includes(id)))}
            compare={compare}
            onCompareChange={setCompare}
            format={num}
            height={240}
          />
        ) : (
          <Panel title="Tickets by week" aside="Last 8 weeks">
            <div className="px-4 pb-4">
              <GroupedBar className="max-w-none!" label="Tickets by week" categories={WEEKS} series={drawn.map((metric) => ({ name: metric.label, values: metric.values }))} format={num} height={240} />
            </div>
          </Panel>
        )}
      </div>
      <ControlList label="Chart controls" className="@3xl/page:w-64 @3xl/page:shrink-0">
        <ControlSection
          title="Metrics"
          action={
            <Button variant="ghost" size="xs" disabled={shown.length === ALL.length} onClick={() => setShown(ALL)}>
              Reset
            </Button>
          }
        >
          {METRICS.map((metric) => {
            const on = shown.includes(metric.id);
            return <Checkbox key={metric.id} size="sm" label={metric.label} checked={on} disabled={on && shown.length === 1} onCheckedChange={(next) => toggle(metric.id, next)} />;
          })}
        </ControlSection>
        <ControlSection title="Chart">
          <Select size="sm" aria-label="Chart" options={CHARTS} value={chart} onValueChange={setChart} />
          <Switch
            size="sm"
            side="left"
            label="Previous period"
            description={chart === "line" ? undefined : "Only on lines"}
            checked={chart === "line" && compare}
            disabled={chart !== "line"}
            onCheckedChange={setCompare}
          />
        </ControlSection>
      </ControlList>
    </div>
  );
}
