import { useState } from "react";

import { TimeChart } from "@/house/charts/time-chart";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { addDays, dayMonth, money, moneyShort, num } from "@/house/format";

const FROM = "2026-10-05";
const wave = (index: number) => 11800 + index * 145 + Math.sin(index / 2.1) * 1500 + Math.sin(index * 1.7) * 700;
const past = Array.from({ length: 48 }, (_, index) => ({ label: dayMonth(addDays(FROM, index)), value: Math.round(wave(index)) }));
const next = Array.from({ length: 21 }, (_, index) => {
  const value = Math.round(past[47]!.value + index * 120);
  return { label: dayMonth(addDays(FROM, 48 + index)), value, low: value - 380 - index * 150, high: value + 380 + index * 170 };
});
const PRICE = [18, 18, 18, 21, 21, 21, 21, 24, 24, 24, 27, 27].map((value, index) => ({ label: `${index + 1}/26`, value }));

export default function TimeChartSample() {
  const [span, setSpan] = useState("48");
  const shown = past.slice(-Number(span));
  return (
    <div className="grid w-full gap-6">
      <TimeChart title="Daily sales" note="All stores" points={[...past, ...next]} forecastFrom={past.length} format={money} formatAxis={moneyShort} />
      <TimeChart
        title="Orders"
        points={shown.map((point) => ({ ...point, value: Math.round(point.value / 42) }))}
        previous={shown.map((_, index) => Math.round(wave(index - 6) / 47))}
        events={[{ at: shown.length - 9, label: "Free delivery starts" }]}
        format={num}
        actions={<SegmentedControl aria-label="Period" value={span} onValueChange={setSpan} options={[{ value: "14", label: "2 wk" }, { value: "48", label: "7 wk" }]} />}
      />
      <TimeChart title="Price per kilo" points={PRICE} shape="step" format={money} zero higherIsBetter={false} events={[{ at: 3, label: "New supplier" }, { at: 10, label: "Energy surcharge" }]} />
    </div>
  );
}
