import { useState } from "react";

import { dayMonthYear, num, today } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";

import { Count, Fact, Line, Sheet, Submit, type Commit, type StockProps } from "./fields";
import { distribute, type DatedStock, type Named, type Quantities } from "./units";

export type StockAllocationProps = StockProps & {
  /** Source stock, receipt, or requested pick quantity. */
  units: number;
  onConfirm: Commit<Quantities>;
} & (
  | { mode: "transfer"; rows: readonly Named[] }
  | { mode: "orders"; rows: readonly DatedStock[] }
  | { mode: "lots"; rows: readonly DatedStock[]; today?: string }
);

/** Quarantine excludes lots from this pick only. Key by receipt, transfer or pick. */
export function StockAllocation(props: StockAllocationProps) {
  const { mode, label, units } = props;
  const { common: c, allocation: t } = words.work.stock;
  const [priority, setPriority] = useState<string>();
  const [held, setHeld] = useState<string[]>([]);
  const [amounts, setAmounts] = useState<Quantities>({});
  const { lines, left, used, split, valid } = distribute(units, props.mode === "transfer" ? { ...props, amounts }
    : props.mode === "orders" ? { ...props, priority } : { ...props, today: props.today ?? today(), held });
  const lots = mode === "lots";
  const waiting = lines.reduce((sum, l) => sum + l.remaining, 0);
  const summary = left < 0 ? `${c.over}: ${num(-left)}` : mode === "transfer" ? `${t.keep}: ${num(left)}`
    : lots ? `${c.short}: ${num(left)}` : `${t.waiting}: ${num(waiting)} · ${c.left}: ${num(left)}`;
  return <Sheet {...props} empty={!lines.length} detail={<Fact name={lots ? t.needed : mode === "orders" ? t.received : t.from}>{num(units)}</Fact>}>
    {lines.map(line => <Line key={line.id}>
      <div className="min-w-28 flex-1">
        <p className="font-medium">{line.label}</p>
        {line.date && <p className="text-xs text-ink-secondary">{lots ? t.expires : t.ordered} {dayMonthYear(line.date)} · {num(line.capacity)}</p>}
      </div>
      {mode === "transfer" ? <Count name={`${line.label} · ${c.units}`} value={amounts[line.id] ?? 0}
        invalid={line.invalid || left < 0 && line.units > 0} onChange={n => setAmounts({ ...amounts, [line.id]: n })} /> :
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-14"><Fact name={lots ? t.take : t.give}>{num(line.units)}</Fact></div>
          <div className="w-20"><Fact name={lots ? c.left : t.waiting}>{num(line.remaining)}</Fact></div>
          {lots ? <div className="w-28">
            {line.expired ? <span className="text-destructive">{t.expired}</span> :
              <Checkbox className="min-h-11 items-center!" label={<span className="text-xs">{t.hold}<span className="sr-only"> {line.label}</span></span>} checked={line.held}
                onCheckedChange={on => setHeld(on ? [...held, line.id] : held.filter(id => id !== line.id))} />}
          </div> : <Button variant="secondary" size="xs" className="min-w-28" onClick={() => setPriority(priority === line.id ? undefined : line.id)}>
            {priority === line.id ? t.oldest : t.first}
          </Button>}
        </div>}
    </Line>)}
    <Line>
      <div aria-live="polite" className={left < 0 || lots && left || lines.some(l => l.invalid) ? "text-destructive" : "text-ink-secondary"}>
        {lines.some(l => l.invalid) ? c.invalid : summary}
      </div>
      <Submit act={t[mode]} detail={`${label} · ${num(used)} · ${summary}`} disabled={!valid} onConfirm={() => props.onConfirm(split)} />
    </Line>
  </Sheet>;
}
