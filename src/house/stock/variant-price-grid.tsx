import { useState } from "react";
import { editAmount } from "@/house/controls/amount-model";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { matrix, reprice, type Variant } from "./commerce";
import { Line, Sheet, Submit, type Commit, type StockProps } from "./fields";

export interface VariantPriceGridProps extends StockProps {
  variants: readonly Variant[];
  currency?: string;
  onApply: Commit<Record<string, number>>;
}

export function VariantPriceGrid({ variants, currency, onApply, ...props }: VariantPriceGridProps) {
  const { grid: t } = words.work.stock;
  const { format, unit } = minorCurrency(currency);
  const [selected, setSelected] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const digits = Math.log10(unit);
  const price = Math.round((editAmount(draft, digits).value ?? 0) * unit);
  const changes = reprice(variants, selected, price);
  const count = Object.keys(changes).length;
  const { colors, sizes } = matrix(variants);
  function toggle(ids: string[], on: boolean) {
    setSelected(on ? [...new Set([...selected, ...ids])] : selected.filter(id => !ids.includes(id)));
  }

  return <Sheet {...props} empty={!variants.length} detail={<span>{t.selected}: {num(variants.filter(v => !v.locked && selected.includes(v.id)).length)}</span>}>
    <Line>
      <div className="w-44"><Input label={t.change} placeholder={format(0)} inputMode="decimal" value={draft}
        onValueChange={v => setDraft(editAmount(v, digits).text)} /></div>
      <Button size="xs" variant="secondary" disabled={!selected.length} onClick={() => setSelected([])}>{t.clear}</Button>
    </Line>
    {colors.map(color => {
      const row = variants.filter(v => v.color === color);
      const ids = row.filter(v => !v.locked).map(v => v.id);
      return <div key={color} className="flex flex-col px-4 py-2 @lg:flex-row">
        <Checkbox className="min-h-11 items-center! font-medium @lg:w-28" label={color} disabled={!ids.length}
          checked={!ids.some(id => selected.includes(id)) ? false : ids.every(id => selected.includes(id)) ? true : "mixed"}
          onCheckedChange={on => toggle(ids, on)} />
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-1 @lg:grid-cols-3">
          {sizes.map(size => {
            const v = row.find(item => item.size === size);
            if (!v) return <span key={size} className="p-2 text-ink-secondary">{size} · —</span>;
            return <Checkbox key={size} className="min-h-14 items-center! rounded-xl p-2 has-enabled:hover:bg-fill-hover" disabled={v.locked}
              checked={!v.locked && selected.includes(v.id)} onCheckedChange={on => toggle([v.id], on)}
              label={<span className="text-body">
                <span className="block text-xs text-ink-secondary"><span className="sr-only">{color} </span>{size}{v.locked && ` · ${t.locked}`}</span>
                {changes[v.id] ? <><s className="text-xs text-ink-secondary">{format(v.price)}</s> <span className="font-medium text-brand-ink">{format(price)}</span></> : format(v.price)}
              </span>} />;
          })}
        </div>
      </div>;
    })}
    <Line>
      <span aria-live="polite">{count > 0 && `${num(count)} × ${format(price)}`}</span>
      <Submit act={t.apply} detail={`${props.label} · ${num(count)} × ${format(price)}`} disabled={!count}
        onConfirm={async () => { await onApply(changes); setSelected([]); setDraft(""); }} />
    </Line>
  </Sheet>;
}
