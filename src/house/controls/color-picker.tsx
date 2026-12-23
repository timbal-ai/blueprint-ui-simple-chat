import { useState, type PointerEvent } from "react";
import { words } from "@/house/locale";
import { num } from "@/house/format";
import { Input } from "@/stacks/ui/input";
import { Button } from "@/stacks/ui/button";
import { Slider } from "./slider";
import { ColorSwatch, type Swatch } from "./color-swatch";
import { fromHex, normalizeHex, toHex } from "./choice-model";
import { toast } from "./toast";

export interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  saved?: readonly Swatch[];
  opacity?: number;
  onOpacityChange?: (percent: number) => void;
}

export function ColorPicker({ label, value, saved, onChange, opacity = 100, onOpacityChange }: ColorPickerProps) {
  const say = words.parts.choice.color;
  const [draft, setDraft] = useState<string>();
  const [alpha, setAlpha] = useState<string>();
  // RGB loses hue at zero saturation and both coordinates at black.
  const [last, setLast] = useState({ h: 0, s: 0, v: 0 });
  const hex = normalizeHex(value);
  const hsv = hex === toHex(last) ? last : fromHex(value) ?? last;
  const Dropper = typeof window !== "undefined" && (window as Window & {
    EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> };
  }).EyeDropper;
  function paint(next: typeof hsv) {
    setLast(next);
    setDraft(undefined);
    onChange(toHex(next));
  }
  function point(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary) return;
    if (e.type === "pointerdown" && e.button === 0) e.currentTarget.setPointerCapture(e.pointerId);
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const bound = (n: number) => Math.max(0, Math.min(n, 1));
    paint({ h: hsv.h, s: bound((e.clientX - rect.left) / rect.width), v: 1 - bound((e.clientY - rect.top) / rect.height) });
  }
  return (
    <section aria-label={label} className="choice-card max-w-sm">
      <div className="mb-3 flex items-center justify-between gap-2 font-medium">
        {label}
        {Dropper && <Button size="xs" variant="secondary" onClick={async () => {
          try {
            const picked = await new Dropper().open();
            setDraft(undefined);
            onChange(picked.sRGBHex);
          } catch (error) {
            if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(words.confirm.failed);
          }
        }}>{say.sample}</Button>}
      </div>
      <div className="choice-area" style={{ backgroundColor: toHex({ h: hsv.h, s: 1, v: 1 }) }} onPointerDown={point} onPointerMove={point}>
        <span style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }} />
        {(["s", "v"] as const).map(key => (
          <div key={key} className="sr-only">
            <Slider aria-label={key === "s" ? say.saturation : say.brightness} value={[Math.round(hsv[key] * 100)]}
              onValueChange={([percent]) => paint({ ...hsv, [key]: percent / 100 })} />
          </div>
        ))}
      </div>
      <div className="choice-hue">
        <Slider aria-label={say.hue} max={360} value={[Math.round(hsv.h)]} onValueChange={([h]) => paint({ ...hsv, h })} />
      </div>
      <div className="flex items-center gap-2">
        <span className="size-8 shrink-0 rounded-full border border-hairline" style={{ backgroundColor: hex, opacity: opacity / 100 }} />
        <Input className="min-w-0 flex-1" aria-label={say.hex} value={draft ?? hex ?? value}
          validation={normalizeHex(draft ?? value) ? "none" : "error"}
          onValueChange={text => {
            setDraft(text);
            const next = normalizeHex(text);
            if (next) onChange(next);
          }} onBlur={() => { if (draft && normalizeHex(draft)) setDraft(undefined); }}
          onKeyDown={e => { if (e.key === "Escape") setDraft(undefined); }} />
        {onOpacityChange && <Input className="w-20! shrink-0" aria-label={say.opacity} inputMode="numeric" suffix="%" value={alpha ?? num(opacity)}
          onValueChange={text => {
            if (!/^\d{0,3}$/.test(text)) return;
            const next = Math.min(100, Number(text));
            setAlpha(text ? num(next) : "");
            if (text) onOpacityChange(next);
          }} onBlur={() => setAlpha(undefined)} />}
      </div>
      {!normalizeHex(draft ?? value) && <p role="alert" className="mt-2 text-body text-destructive">{say.invalid}</p>}
      {!!saved?.length && <div className="mt-4"><ColorSwatch size="sm" label={say.saved} options={saved} value={hex ?? value}
        onChange={next => { setDraft(undefined); onChange(next); }} /></div>}
    </section>
  );
}
