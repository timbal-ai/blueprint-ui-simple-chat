import { MetricStrip, type Metric } from "@/stacks/ui/metric-strip";

const METRICS: Metric[] = [
  { value: 84.2, prefix: "$", suffix: "K", decimals: 1, label: "Monthly revenue", delta: { text: "+12.6% vs last month", trend: "up" } },
  { value: 1284, label: "Active customers", delta: { text: "+48 this month", trend: "up" } },
  { value: 412, label: "Trial signups", delta: { text: "-3.1% vs last month", trend: "down" } },
  { value: 38, suffix: " min", label: "Median first reply", delta: { text: "Same as last month", trend: "neutral" } },
];

export default function MetricStripSample() {
  return <MetricStrip metrics={METRICS} aria-label="Halden Studio, last 30 days" />;
}
