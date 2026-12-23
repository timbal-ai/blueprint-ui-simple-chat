import type { CSSProperties } from "react";
import { gutter } from "@/house/controls/line-plot";
import { MultiLine } from "@/house/controls/multi-line";
import { num, time } from "@/house/format";
import "@/styles/latency-window.css";

const hours = Array.from({ length: 24 }, (_, i) => time(new Date(Date.UTC(2026, 11, 15, i)).toISOString()));
const median = [43,45,48,43,37,48,58,47,51,65,60,63,148,114,65,51,64,69,68,65,53,47,40,38];
const p95 = median.map((ms, i) => ms * 2 + i % 5 * 6);

/** Guides correspond to the two named readings, also announced at the crosshair. */
export default function LatencySample() {
  return (
    <div style={{ "--axis": `${gutter}px` } as CSSProperties}>
    <MultiLine title="API latency · 24 h" className="latency-window mx-auto"
      description={`↑ ${hours[10]} deploy · ! ${hours[12]} incident`}
      labels={hours.map((label, i) => i === 10 ? `↑ ${label} deploy` : i === 12 ? `! ${label} incident` : label)}
      series={[
        { id: "95", label: "p95", values: p95 },
        { id: "99", label: "p99", values: p95.map((ms, i) => ms + 35 + (i % 4) * 11) },
        { id: "50", label: "p50", values: median },
        { id: "target", label: "SLO", values: hours.map(() => 200) },
      ]} format={n => `${num(n)} ms`} />
    </div>
  );
}
