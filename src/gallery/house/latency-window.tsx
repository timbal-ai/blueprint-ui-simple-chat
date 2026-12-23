import { MultiLine } from "@/house/controls/multi-line";
import { Tile } from "@/house/reliability/marks";
import { Clock } from "@/house/icons";
import { num, time } from "@/house/format";
import "@/styles/latency-window.css";
const labels = Array.from({ length: 49 }, (_, i) => time(new Date(Date.UTC(2026, 11, 15, 0, i * 30)).toISOString()));
const p50 = labels.map((_, i) => 48 + Math.round(7 * Math.sin(i / 3)) + ((i * 17) % 5));
const p95 = p50.map((n, i) => n * 4 + (i === 8 ? 84 : i === 36 ? 130 : i > 36 ? Math.round(120 - (i - 36) * 7) : 0));
const p99 = p95.map((n, i) => Math.round(n * 1.6) + 115 + (i === 8 || i === 36 ? 149 : (i % 3) * 14));
const guides = [
  { index: 8, label: `Build 76 · ${p99[8]} ms` },
  { index: 36, label: `OPS-812 · ${p99[36]} ms` },
];
export default function LatencySample() {
  return (
    <MultiLine
      title="Dispatch latency"
      titleMark={<Tile icon={Clock} />}
      compactCompare
      renderFigure={(value) => (
        <>
          <span className="text-display">{num(value)}</span> <span className="text-body font-normal text-ink-secondary">ms</span>
        </>
      )}
      endLabels
      seriesColors={{ 95: "var(--chart-1)", 99: "var(--ink)", 50: "var(--ink-secondary)", target: "var(--ink-tertiary)" }}
      className="latency-window max-w-none!"
      description="Dec 15–16 · API · 30 min buckets"
      labels={labels.map((label, i) => [label, guides.find((g) => g.index === i)?.label].filter(Boolean).join(" · "))}
      guides={guides}
      dashedSeries="99"
      height={175}
      summary="+32 ms vs yesterday · Target 420 ms"
      series={[
        { id: "95", label: "p95", values: p95, previous: p95.map((n) => n - 32) },
        { id: "99", label: "p99", values: p99 },
        { id: "50", label: "p50", values: p50 },
        { id: "target", label: "SLO", values: labels.map(() => 420) },
      ]}
      format={(n) => `${num(n)} ms`}
    />
  );
}
