import { StatsBand, type BandStat } from "@/stacks/ui/stats-band";

const STATS: BandStat[] = [
  { value: 2.4, suffix: "M", decimals: 1, label: "Shipments delivered", detail: "Across 38 countries" },
  { value: 99.2, suffix: "%", decimals: 1, label: "On-time rate", detail: "Measured at the dock door" },
  { value: 640, prefix: "$", suffix: "M", label: "Freight spend managed", detail: "For 1,900 shippers" },
];

export default function StatsBandSample() {
  return (
    <StatsBand
      eyebrow="Lumen Freight in numbers"
      title="Trusted to move freight every day"
      description="Figures for the twelve months to March 2026."
      stats={STATS}
    />
  );
}
