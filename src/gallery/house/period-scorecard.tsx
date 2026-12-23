import { PeriodScorecard } from "@/house/delivery/period-scorecard";
import { minutes, num, pct } from "@/house/format";

export default function ScorecardSample() {
  return (
    <PeriodScorecard
      label="DORA · Production"
      total="110 production releases · 4 failures"
      comparison="Nov 23 – Dec 20 vs previous 28 days · 12-week trends"
      metrics={[
        {
          id: "deploy",
          label: "Deploys per working day",
          current: 5.5,
          previous: 4,
          format: (n) => num(n, 1),
          series: [2, 3, 2, 4, 3, 5, 4, 4, 6, 5, 5, 6],
        },
        {
          id: "lead",
          label: "Median lead time",
          current: 190,
          previous: 265,
          format: minutes,
          series: [410, 380, 350, 390, 280, 300, 260, 220, 230, 180, 200, 150],
        },
        {
          id: "fail",
          label: "Change failure rate",
          current: 0.036,
          previous: 0.028,
          formatDelta: (n) => `${num(n * 100, 1)} pp`,
          format: (n) => `${num(n * 100, 1)}%`,
          series: [16, 12, 17, 14, 11, 13, 14, 10, 9, 6, 10, 7],
        },
        {
          id: "recover",
          label: "Median restore time",
          current: 28,
          previous: 42,
          format: minutes,
          series: [68, 40, 35, 58, 50, 42, 37, 39, 40, 26, 24, 22],
        },
      ]}
      extra={{ label: "Rework", value: `7 / 110 · ${pct(7 / 110)}` }}
      exceptions={{
        label: "Latest production failures",
        items: [
          {
            id: "1",
            resolution: "Patched",
            label: "Update access policy",
            at: "2026-12-20T13:06:00Z",
            reference: "c39f032",
            author: "Ina Sanz",
            place: "API",
            status: "failed",
            durationMs: 71000,
          },
          {
            id: "2",
            resolution: "Reverted",
            label: "Resize photo previews",
            at: "2026-12-17T15:36:00Z",
            reference: "b811fc1",
            author: "Nil Lima",
            place: "Worker",
            status: "failed",
            durationMs: 129000,
          },
          {
            id: "3",
            label: "Rotate cache nodes",
            at: "2026-12-11T08:20:00Z",
            reference: "331fced",
            author: "Lee Valls",
            place: "Cache",
            status: "failed",
            durationMs: 65000,
            resolution: "Patched",
          },
          {
            id: "4",
            label: "Defer report generation",
            at: "2026-12-06T15:35:00Z",
            reference: "3cfda37",
            author: "Vera Lin",
            place: "Web",
            status: "failed",
            durationMs: 88000,
            resolution: "Reverted",
          },
        ],
      }}
    />
  );
}
