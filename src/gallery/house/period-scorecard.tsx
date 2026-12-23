import { PeriodScorecard } from "@/house/delivery/period-scorecard";
import { minutes, num, pct } from "@/house/format";

export default function ScorecardSample() {
  return (
    <PeriodScorecard label="DORA · Production" className="mx-auto w-full max-w-2xl"
      comparison="Last 4 weeks vs prior 4 · 12-week trends"
      metrics={[
        { id: "deploy", label: "Deploys per day", current: 5.5, previous: 4, format: n => num(n, 1), series: [2,3,2,4,3,5,4,4,6,5,5,6] },
        { id: "lead", label: "Change lead time", current: 190, previous: 265, format: minutes, series: [410,380,350,390,280,300,260,220,230,180,200,150] },
        { id: "fail", label: "Change failure rate", current: 0.08, previous: 0.12, format: pct, series: [16,12,17,14,11,13,14,10,9,6,10,7] },
        { id: "recover", label: "Recovery time", current: 28, previous: 42, format: minutes, series: [68,40,35,58,50,42,37,39,40,26,24,22] },
      ]}
      extra={{ label: "Rework", value: pct(0.06) }}
      exceptions={{ label: "Latest production failures", items: [
        { id: "1", label: "Update access policy", at: "2026-12-20T13:06:00Z", reference: "c39f032", author: "Ina Sanz", place: "API", status: "failed", durationMs: 71000 },
        { id: "2", label: "Resize photo previews", at: "2026-12-17T15:36:00Z", reference: "b811fc1", author: "Nil Lima", place: "Worker", status: "failed", durationMs: 129000 },
      ] }}
    />
  );
}
