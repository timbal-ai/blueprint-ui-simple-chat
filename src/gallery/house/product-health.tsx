import { Receipt } from "@/house/icons";
import { ProductHealth } from "@/house/usage/product-health";
import { addDays, compact, dayMonth, money, num } from "@/house/format";

const traffic = ["24 hours", "7 days", "4 weeks"].map((range, k) => {
  const labels = Array.from({ length: [24, 7, 28][k] }, (_, i) =>
    k ? dayMonth(addDays("2026-09-30", i - (k === 1 ? 6 : 27))) : `${i}:00`,
  );
  const left = labels.map((_, i) => Math.round(7600 - 4100 * Math.cos((i * 6.28) / labels.length) + 700 * Math.sin(i * 1.13)));
  const right = labels.map((_, i) => Math.round(182 + 32 * Math.sin(i * 0.38) + (i === Math.floor(labels.length * 0.41) ? 230 : 0)));
  return {
    range,
    title: "API performance",
    hint: "Peak throughput and average 95th percentile response time. Dotted marker: release.",
    labels,
    events: labels.map((_, i) => (i === Math.floor(labels.length * 0.41) ? "Release 3.8" : undefined)),
    left: {
      label: "Requests per minute",
      format: num,
      formatAxis: compact,
      values: left,
      summary: num(Math.max(...left)),
      comparison: `+${9 + k}% · peak`,
    },
    right: {
      label: "Response p95",
      unit: "ms",
      format: (v: number) => `${num(v)} ms`,
      values: right,
      summary: `${num(right.reduce((a, b) => a + b, 0) / right.length)} ms`,
      comparison: `−${4 + k}% · average`,
    },
  };
});
const adoption = [8, 12, 16].map((n) => {
  const labels = Array.from({ length: n }, (_, i) => dayMonth(addDays("2026-09-30", 7 * (1 + i - n))));
  const series = ["Willow", "Pico", "Nook", "Rill"].map((label, j) => ({
    label,
    values: labels.map((_, i) => Math.round(2890 - 748 * j + i * 28 * (j + 1) + 46 * Math.sin(i + j))),
  }));
  const fast = series[3].values;
  return {
    title: "Connected workspaces",
    range: `${n} weeks`,
    labels,
    series,
    highlight: 3,
    formatAxis: compact,
    hint: "Distinct active installations by connector.",
    comparison: `+${num(100 * (fast[n - 1] / fast[0] - 1), 1)}% · fastest since ${labels[0]}`,
  };
});
const points = (values: number[]) =>
  values.map((value, i) => ({ label: dayMonth(addDays("2026-09-30", i + 1 - values.length)), value }));
const daily = [15340, 15115, 15224, 15734, 15910, 16004, 15513, 15788, 16221, 16590, 16822, 16320, 16600, 16517];
const weekly = (start: number) => daily.slice(start, start + 7).reduce((sum, n) => sum + n, 0);
const growth = (weekly(7) / weekly(0) - 1) * 100;
export default function Sample() {
  return (
    <ProductHealth
      label="Product pulse"
      subtitle="Harbor Notes · September 30, 2026"
      traffic={traffic}
      adoption={adoption}
      activity={{
        title: "Active accounts",
        hint: "Accounts with an edit during the day.",
        note: "Daily · past two weeks",
        format: num,
        points: points(daily),
        comparison: {
          change: { text: `+${num(growth, 1)}%`, up: growth > 0 },
          caption: "7-day mean vs. prior week",
        },
      }}
      metrics={[
        {
          title: "Trial upgrades",
          hint: "Trials ending in a purchase.",
          format: (v) => `${num(v, 1)}%`,
          comparison: { change: { text: "−0.3 pp", up: false }, caption: "From 8.2% on Sep 24" },
          points: points([8.2, 8.6, 8.4, 8.9, 9.1, 8.3, 7.9]),
        },
        {
          title: "Monthly recurring",
          titleMark: <Receipt aria-hidden className="mt-1 size-4 shrink-0 text-ink-secondary" />,
          hint: "Active plans at monthly rates.",
          format: (v) => money(v / 100),
          points: points([22640000, 22712000, 22803000, 22910100, 23090100, 23141200]),
        },
      ]}
    />
  );
}
