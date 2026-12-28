import { ThresholdGauge } from "@/house/figures/threshold-gauge";
import { money } from "@/house/format";

const READINGS = [
  { label: "Open credit, Vale Works", value: 12_400 },
  { label: "Open credit, Harbour Foods", value: 21_900 },
  { label: "Open credit, Mill Street", value: 31_600 },
];

export default function ThresholdGaugeSample() {
  return (
    <div className="@container w-full">
      <div className="grid gap-10 @2xl:grid-cols-3">
        {READINGS.map(({ label, value }) => (
          <ThresholdGauge key={label} label={label} caption="Open credit" value={value} max={35_000} warning={20_000} limit={30_000} format={money}
            warningLabel="Review" limitLabel="Limit" statusLabels={["Within terms", "Review before shipping", "Over the limit"]} />
        ))}
      </div>
    </div>
  );
}
