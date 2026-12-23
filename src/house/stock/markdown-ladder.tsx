import { useState } from "react";
import { dayMonthYear, minorCurrency, num, today as todayOf } from "@/house/format";
import { words } from "@/house/locale";
import { markdown, type Stage } from "./commerce";
import { Count, DateField, Fact, Line, Sheet, Submit, type Commit, type StockProps } from "./fields";

export interface MarkdownLadderProps extends StockProps {
  price: number;
  currency?: string;
  today?: string;
  initial: readonly Stage[];
  onSchedule: Commit<readonly Stage[]>;
}

export function MarkdownLadder({ price, currency, today = todayOf(), initial, onSchedule, ...props }: MarkdownLadderProps) {
  const { ladder: t, common: c } = words.work.stock;
  const { format } = minorCurrency(currency);
  const [steps, setSteps] = useState(initial);
  const { lines, valid } = markdown(price, steps, today);
  const change = (index: number, patch: Partial<Stage>) => setSteps(steps.map((s, i) => i === index ? { ...s, ...patch } : s));
  return <Sheet {...props} empty={!lines.length} detail={<span>{format(price)}</span>}>
    {lines.map((s, i) => {
      const name = `${t.step} ${num(i + 1)}`;
      return <Line key={i}>
        <div className="flex min-w-36 flex-1 flex-col gap-1 max-sm:basis-full">
          <span className="text-xs text-ink-secondary">{name}</span>
          <DateField name={`${name} · ${c.date}`} date={s.date} min={today} onChange={date => change(i, { date })} />
        </div>
        <Count wide label={t.off} name={`${name} · ${t.off}`} value={s.percent} invalid={s.error === "percent" || s.error === "lower"}
          onChange={percent => change(i, { percent })} />
        <div className="w-24"><Fact name={c.price}>{format(s.price)}</Fact></div>
        {s.error && <span role="alert" className="basis-full text-xs text-destructive">{t[s.error]}</span>}
      </Line>;
    })}
    <Line className="justify-end">
      <Submit act={t.schedule} disabled={!valid} detail={lines.map(s => `${dayMonthYear(s.date)} · ${format(s.price)}`).join(" / ")} onConfirm={() => onSchedule(steps)} />
    </Line>
  </Sheet>;
}
