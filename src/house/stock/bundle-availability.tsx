import { useState } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Count, Fact, Line, Sheet, type StockProps } from "./fields";
import { assemble, type Part } from "./units";

export interface BundleAvailabilityProps extends StockProps { parts: readonly Part[] }

/** A local what-if: changes do not adjust actual inventory. */
export function BundleAvailability({ parts, ...props }: BundleAvailabilityProps) {
  const { bundle: t, common: c } = words.work.stock;
  const [draft, setDraft] = useState<Record<string, Partial<Part>>>({});
  const { count, lines, valid } = assemble(parts.map(p => ({ ...p, ...draft[p.id] })));
  return <Sheet {...props} empty={!parts.length} detail={<div aria-live="polite"><Fact name={t.kits}><span className="text-2xl">{valid ? num(count) : "—"}</span></Fact></div>}>
    {lines.map(p => <Line key={p.id}>
      <div className="min-w-28 flex-1 max-sm:basis-full">
        <p className="font-medium">{p.label}</p>
        {valid && p.need > 0 && <p className="text-xs text-destructive">{t.limit} · {t.need}: {num(p.need)}</p>}
      </div>
      {(["each", "stock"] as const).map(key => {
        const label = key === "each" ? t.each : c.stock;
        return <Count key={key} label={label} name={`${p.label} · ${label}`} value={p[key]}
          invalid={!Number.isFinite(p[key]) || key === "each" && !p.each}
          onChange={value => setDraft({ ...draft, [p.id]: { ...draft[p.id], [key]: value } })} />;
      })}
      <div className="w-16"><Fact name={c.left}>{valid ? num(p.left) : "—"}</Fact></div>
    </Line>)}
    <Line>
      <span role="status" className="text-destructive">{!valid && c.invalid}</span>
      <Button variant="secondary" size="sm" disabled={!Object.keys(draft).length} onClick={() => setDraft({})}>{c.reset}</Button>
    </Line>
  </Sheet>;
}
