import { minorCurrency, num } from "@/house/format";
import { Star } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { compareQuotes, type Supplier } from "./commerce";
import { Sheet, type Commit, type StockProps } from "./fields";
import { useCartChange } from "./use-cart-change";

export type { Supplier };
export interface SupplierCompareProps extends StockProps {
  suppliers: readonly Supplier[]; units: number; maxDays: number; currency?: string;
  chosen?: string; onChoose: Commit<string | undefined>;
}

export function SupplierCompare({ suppliers, units, maxDays, currency, chosen, onChoose, ...props }: SupplierCompareProps) {
  const { supplier: t, common } = words.parts.commerce;
  const { format } = minorCurrency(currency);
  const { value, busy, change } = useCartChange(chosen, onChoose);
  const rows = compareQuotes(suppliers, units);
  return <Sheet {...props} empty={!rows.length} detail={`${common.quantity} · ${num(units)}`}>
    <div className={cn("grid divide-y divide-hairline @2xl:divide-x @2xl:divide-y-0", rows.length === 2 ? "@2xl:grid-cols-2" : "@2xl:grid-cols-3")}>
      {rows.map(q => <div key={q.id} className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-1 font-medium">
          {q.label}<span className="flex items-center gap-1 text-xs"><Star className="size-3.5 fill-current" />{num(q.rating, 1)}</span>
        </div>
        <div className="mt-auto">
          <p className="text-2xl font-medium">{format(q.total)}</p>
          <p className="min-h-5 text-xs text-ink-secondary">{!q.eligible ? t.below : q.best ? t.best : null}</p>
        </div>
        <dl className="space-y-2 text-xs">
          {[[common.rate, format(q.price)], [t.freight, format(q.freight)],
            [q.fast ? t.fast : t.lead, `${num(q.days)} ${t.days}${q.days > maxDays ? ` · ${t.late}` : ""}`],
            [q.lowest ? t.lowest : t.minimum, num(q.minimum)]].map(([label, text], i) =>
            <div key={label} className="flex flex-wrap justify-between gap-1"><dt className="text-ink-secondary">{label}</dt>
              <dd className={cn(i === 2 && q.days > maxDays && "text-warning")}>{text}</dd></div>)}
        </dl>
        <Button size="sm" aria-pressed={value === q.id} disabled={busy || !q.eligible}
          variant={value === q.id ? "primary" : "outline"} onClick={() => void change(value === q.id ? undefined : q.id, common.saved)}>
          {value === q.id ? t.chosen : t.choose}
        </Button>
      </div>)}
    </div>
  </Sheet>;
}
