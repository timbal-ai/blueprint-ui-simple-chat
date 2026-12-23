import { useRef, useState } from "react";
import { Clock } from "@/house/icons";
import { words } from "@/house/locale";
import { durationText, parseDuration } from "./field-values";
import "@/styles/field-parts.css";

export interface DurationInputProps {
  label: string;
  /** All values including presets in seconds. */
  value: number;
  onChange: (seconds: number) => void;
  presets?: readonly number[];
}

export function DurationInput({ label, value, onChange, presets = [900, 1800, 2700, 3600, 5400, 7200] }: DurationInputProps) {
  const t = words.parts.fields.duration;
  const [draft, setDraft] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const drag = useRef<{ y: number; base: number; step: number } | null>(null);
  const invalid = draft !== undefined && parseDuration(draft) === null;
  const segments = [Math.floor(value / 3600), Math.floor(value / 60) % 60, value % 60];
  const clock = segments.map(n => String(n).padStart(2, "0")).join(":");
  function apply(seconds: number) {
    setDraft(undefined);
    onChange(Math.max(0, seconds));
  }
  function select(i: number) {
    const start = i ? clock.length - (i === 1 ? 5 : 2) : 0;
    requestAnimationFrame(() => input.current?.setSelectionRange(start, i ? start + 2 : clock.length - 6));
  }
  return <div className="field-parts space-y-2 text-body">
    <div className="field-part form-field flex items-center gap-3 px-3" aria-invalid={invalid}>
      <Clock aria-hidden className="size-4 shrink-0 text-ink-secondary" />
      <input aria-label={label} ref={input} aria-invalid={invalid} value={draft ?? clock} className="h-11 min-w-0 flex-1 touch-pan-x tabular-nums"
        onChange={e => setDraft(e.target.value)}
        onBlur={() => { if (draft !== undefined && !invalid) apply(parseDuration(draft)!); }}
        onPointerDown={e => {
          if (draft !== undefined) return;
          const i = Math.min(2, Math.floor(Math.max(0, e.clientX - e.currentTarget.getBoundingClientRect().left) / 22));
          drag.current = { y: e.clientY, base: value, step: [3600, 60, 1][i] };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e => {
          const d = drag.current;
          if (d && Math.abs(e.clientY - d.y) >= 8) apply(d.base + Math.round((d.y - e.clientY) / 8) * d.step);
        }}
        onLostPointerCapture={() => { drag.current = null; }}
        onKeyDown={e => {
          const field = e.currentTarget;
          const start = field.selectionStart ?? 0;
          const end = field.selectionEnd ?? start;
          const i = Math.min(2, field.value.slice(0, start).split(":").length - 1);
          if (e.key === "Escape") setDraft(undefined);
          else if (e.key === "Enter") {
            e.preventDefault();
            if (!invalid) field.blur();
          } else if (["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
            apply((parseDuration(field.value) ?? value) + (e.key === "ArrowUp" ? 1 : -1) * [3600, 60, 1][i]);
            select(i);
          } else if (/^\d$/.test(e.key) && draft === undefined && end - start === 2) {
            e.preventDefault();
            segments[i] = +e.key;
            setDraft(segments.map(String).join(":"));
            const pos = segments.slice(0, i).join(":").length + (i ? 2 : 1);
            requestAnimationFrame(() => input.current?.setSelectionRange(pos, pos));
          }
        }}
        onClick={e => {
          if (draft === undefined && e.currentTarget.selectionStart === e.currentTarget.selectionEnd)
            select(Math.min(2, clock.slice(0, e.currentTarget.selectionStart ?? 0).split(":").length - 1));
        }}
        onKeyUp={e => {
          if (!/^\d$/.test(e.key) || !draft || invalid) return;
          const left = draft.slice(0, e.currentTarget.selectionStart ?? 0).split(":");
          if (left.length < 3 && left.at(-1)?.length === 2 && draft.split(":").length === 3) {
            apply(parseDuration(draft)!);
            select(left.length);
          }
        }} />
    </div>
    {invalid ? <p role="alert" className="text-destructive">{t.invalid}</p> :
      <p className="text-xs text-ink-secondary">{durationText(draft ? parseDuration(draft)! : value, true)}</p>}
    <div className="flex flex-wrap gap-1 max-sm:grid max-sm:grid-cols-3">
      {presets.map(seconds => <button type="button" key={seconds} aria-pressed={seconds === value}
        className="rounded-full px-3 py-1.5 text-xs hover:bg-fill aria-pressed:bg-fill aria-pressed:font-medium"
        onClick={() => apply(seconds)}>{durationText(seconds)}</button>)}
    </div>
  </div>;
}
