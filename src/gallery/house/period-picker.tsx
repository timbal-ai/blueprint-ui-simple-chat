import { useState } from "react";

import { addDays, dayMonthYear, today as todayOf } from "@/house/format";
import { PeriodPicker } from "@/house/time/period-picker";
import { formatPeriod, lengthOf, PERIOD_PRESETS, presetsWithin, type Period, type PeriodBounds } from "@/house/time/period";

const TODAY = todayOf();
/** The last closed day: what "Last 7 days" ends on. */
const LAST = addDays(TODAY, -1);

const SHOP: PeriodBounds = { min: addDays(TODAY, -420), max: LAST };
const POP_UP: PeriodBounds = { min: addDays(TODAY, -9), max: LAST };

function Picker({ label, bounds, start }: { label: string; bounds: PeriodBounds; start: string }) {
  const presets = presetsWithin(PERIOD_PRESETS, TODAY, bounds);
  const [period, setPeriod] = useState<Period>(() => presets.find((preset) => preset.id === start)!.range(TODAY, bounds.max));
  return (
    <section aria-label={label} className="flex flex-col items-start gap-2">
      <p className="text-xs text-ink-tertiary">
        {label}, data since {dayMonthYear(bounds.min)}
      </p>
      <PeriodPicker label={`${label} period`} value={period} onChange={setPeriod} presets={presets} bounds={bounds} today={TODAY} />
      <p className="text-sm text-ink-secondary tabular-nums">
        {formatPeriod(period, TODAY)} · {lengthOf(period)} {lengthOf(period) === 1 ? "day" : "days"}
      </p>
    </section>
  );
}

/**
 * Two periods, each said in words under its pill. The shop's data reaches
 * back more than a year, so every preset is offered; the pop-up opened nine
 * days ago, so only the presets it can answer are. Days outside the data
 * cannot be picked, and today is not over yet, so it is not among them.
 */
export default function PeriodPickerSample() {
  return (
    <div className="flex flex-col gap-8">
      <Picker label="Shop orders" bounds={SHOP} start="30d" />
      <Picker label="Pop-up shop" bounds={POP_UP} start="7d" />
    </div>
  );
}
