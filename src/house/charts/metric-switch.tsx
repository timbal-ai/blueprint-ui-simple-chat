import { useState } from "react";
import { TabsOverflow } from "@/house/controls/tabs-overflow";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { MetricTrace } from "./kpi-card";
import { metricReading, type Metric } from "./kpi-card-model";

export interface MetricSwitchProps {
  title: string;
  metrics: readonly (Metric & { label: string })[];
}

export function MetricSwitch({ title, metrics }: MetricSwitchProps) {
  const [selected, select] = useState<string>();
  const [at, setAt] = useState<number | null>(null);
  const metric = metrics.find(item => item.label === selected) ?? metrics[0];
  const current = metric && metricReading(metric, at);
  return (
    <ChartCard title={title}
      selector={<TabsOverflow label={title} items={metrics.map(({ label }) => ({ label, value: label }))}
        value={metric?.label} onValueChange={value => { select(value); setAt(null); }} />}
      figure={<span key={metric?.label} className="chart-wipe inline-block">{current?.figure ?? words.work.charts.missing}</span>}
      caption={current?.caption} change={current?.change}>
      {metric && <MetricTrace key={metric.label} {...metric} at={at} onAt={setAt} height={162} />}
    </ChartCard>
  );
}
