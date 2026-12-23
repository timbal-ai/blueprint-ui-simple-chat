import { Calendar, ChevronDown } from "@/house/icons";
import { words } from "@/house/locale";
import { dateOf, dayOf, formatPeriod, presetOf, type Period, type PeriodBounds, type PeriodPreset } from "@/house/time/period";
import { DateRangePicker } from "@/house/controls/date-range-picker";
import { Popover } from "@/stacks/ui/popover";

/**
 * The period of a report, as a grey pill (`.pill`) that opens the picker of the reference's
 * admin: the presets at the left, two months, Cancel and Apply (Apply waits
 * until something changed). The house `DateRangePicker` owns the draft.
 *
 * Give it only the presets the data can answer (`presetsWithin`) and the data's
 * `bounds`: days outside them cannot be picked. The pill says the preset's
 * name when the period is one, else the days ("Dec 14 – 20").
 */
export function PeriodPicker({
  value,
  onChange,
  presets,
  bounds,
  today,
  label = words.period.label,
}: {
  value: Period;
  onChange: (period: Period) => void;
  presets: PeriodPreset[];
  bounds: PeriodBounds;
  today: string;
  label?: string;
}) {
  const preset = presetOf(value, presets, today, bounds.max);
  return (
    <Popover
      portal
      arrow={false}
      align="start"
      width={740}
      aria-label={label}
      trigger={
        <button type="button" className="pill" aria-label={`${label}: ${preset?.label ?? formatPeriod(value, today)}`}>
          <Calendar aria-hidden />
          <span className="min-w-0 truncate">{preset?.label ?? formatPeriod(value, today)}</span>
          <ChevronDown aria-hidden />
        </button>
      }
    >
      {({ close }) => (
        <DateRangePicker
          // The popover is the face: the picker's own card would be a card inside it.
          className="-m-4 w-auto! max-w-none! bg-transparent! shadow-none!"
          value={{ from: dateOf(value.from), to: dateOf(value.to) }}
          presets={presets.map((item) => ({
            label: item.label,
            range: () => {
              const range = item.range(today, bounds.max);
              return { from: dateOf(range.from), to: dateOf(range.to) };
            },
          }))}
          today={dateOf(today)}
          min={dateOf(bounds.min)}
          max={dateOf(bounds.max)}
          applyLabel={words.period.apply}
          onValueChange={(range) => {
            onChange({ from: dayOf(range.from), to: dayOf(range.to) });
            close();
          }}
          onCancel={close}
        />
      )}
    </Popover>
  );
}
