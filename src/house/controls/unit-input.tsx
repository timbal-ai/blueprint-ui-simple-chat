import { useState } from "react";
import { FieldChevron } from "@/house/icons";
import { words } from "@/house/locale";
import { FieldMenu } from "./field-menu";
import { decimalValue, separator, unitText, type MeasureUnit } from "./field-values";
import "@/styles/field-parts.css";

export type { MeasureUnit } from "./field-values";
export interface UnitInputProps {
  label: string;
  /** Always in base units, independent of the display unit. */
  value: number | null;
  units: readonly MeasureUnit[];
  unit: string;
  onUnitChange: (unit: string) => void;
  onChange: (base: number | null) => void;
}

export function UnitInput({ label, value, units, unit, onChange, onUnitChange }: UnitInputProps) {
  const t = words.parts.fields.unit;
  const [draft, setDraft] = useState<string>();
  const choices = units.filter(u => u.factor > 0 && Number.isFinite(u.factor));
  const active = choices.find(u => u.label === unit) ?? choices[0];
  if (!active) return null;
  const invalid = !!draft && decimalValue(draft) === null;
  const preview = (u: MeasureUnit) => value === null ? "" : `${unitText(value, u)} ${u.label}`;
  return <div className="field-parts space-y-2 text-body">
    <div className="form-field field-part flex items-center gap-2 pl-3 pr-1" aria-invalid={invalid}>
      <input aria-label={label} inputMode="decimal" className="min-w-0 flex-1 tabular-nums" aria-invalid={invalid}
        value={draft ?? (value === null ? "" : unitText(value, active))}
        onFocus={() => setDraft(draft ?? (value === null ? "" : unitText(value, active).replace(separator === "." ? /,/g : /\./g, "")))}
        onBlur={() => { if (!invalid) setDraft(undefined); }}
        onChange={e => {
          const raw = e.target.value;
          setDraft(raw);
          const amount = decimalValue(raw);
          if (!raw) onChange(null);
          else if (amount !== null && Number.isFinite(amount * active.factor)) onChange(amount * active.factor);
        }} />
      <FieldMenu align="end" width={190} triggerLabel={t.label} triggerClassName="flex h-8 items-center gap-2 rounded-full px-3 hover:bg-fill"
        trigger={<>{active.label}<FieldChevron className="size-4" aria-hidden /></>}
        groups={[{ items: choices.map(u => ({ id: u.label, label: preview(u) || u.label, disabled: invalid, onSelect: () => onUnitChange(u.label) })) }]} />
    </div>
    {invalid ? <p role="alert" className="text-destructive">{t.invalid}</p> : value !== null &&
      <p className="text-xs text-ink-secondary tabular-nums">{choices.filter(u => u !== active).slice(0, 2).map(preview).join(" · ")}</p>}
  </div>;
}
