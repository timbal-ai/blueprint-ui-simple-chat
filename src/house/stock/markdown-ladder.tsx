import { StatusBadge } from "@/house/state/status-badge";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Refresh } from "@/house/icons";
import { Tags } from "@/house/icons";
import { useState } from "react";
import { dayMonthYear, minorCurrency, num, today as todayOf } from "@/house/format";
import { words } from "@/house/locale";
import { markdown, type Stage } from "./commerce";

import { NumberInput } from "@/stacks/ui/number-input";
import { DateField, Fact, Line, Sheet, Submit, type Commit, type StockProps } from "./fields";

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
  const change = (index: number, patch: Partial<Stage>) =>
    setSteps(steps.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  return (
    <Sheet
      block
      mark={<Tags aria-hidden />}
      {...props}
      empty={!lines.length}
      state={<StatusBadge>{words.work.stock.tools.draft}</StatusBadge>}
      detail={<span className="text-2xl font-medium">{format(price)}</span>}
    >
      <div className="m-3 flex items-end gap-1 rounded-xl bg-surface-sunken px-2 py-3 @md:m-4 @md:gap-2 @md:px-3">
        {[{ date: today, price }, ...lines].map((s, i) => (
          <div className="min-w-0 flex-1 space-y-1" key={i}>
            <p className="text-xs font-medium @md:text-sm @xl:text-figure">{Number.isFinite(s.price) ? format(s.price) : "—"}</p>
            <div
              className={i ? "rounded-t-lg bg-ink-secondary motion-safe:transition-all" : "rounded-t-lg bg-fill"}
              style={{ height: `${Number.isFinite(s.price) && price > 0 ? Math.max(0, (s.price / price) * 6) : 0}rem` }}
            />
            <p className="text-xs">{i ? `${t.step} ${num(i)}` : words.work.stock.tools.base}</p>
            <p className="text-xs text-ink-secondary">{dayMonthYear(s.date)}</p>
          </div>
        ))}
      </div>
      {lines.map((s, i) => {
        const name = `${t.step} ${num(i + 1)}`;
        return (
          <Line key={i}>
            <div className="flex min-w-36 flex-1 flex-col gap-1 max-sm:basis-full">
              <span className="text-sm font-medium">{name}</span>
              <DateField name={`${name} · ${c.date}`} date={s.date} min={today} onChange={(date) => change(i, { date })} />
            </div>
            <div className="w-40">
              <NumberInput
                aria-label={`${name} · ${t.off}`}
                unit="%"
                min={1}
                max={100}
                value={s.percent}
                onValueChange={(percent) => change(i, { percent })}
              />
            </div>
            <div className="w-24">
              <Fact name={c.price}>{format(s.price)}</Fact>
            </div>
            {s.error && (
              <span role="alert" className="basis-full text-xs text-destructive">
                {t[s.error]}
              </span>
            )}
          </Line>
        );
      })}
      <Line>
        <span>
          {words.work.stock.tools.base} · {format(price)}
        </span>
        {steps !== initial && (
          <GlyphButton label={c.reset} variant="ghost" onClick={() => setSteps(initial)}>
            <Refresh />
          </GlyphButton>
        )}
        <Submit
          act={t.schedule}
          disabled={!valid}
          detail={lines.map((s) => `${dayMonthYear(s.date)} · ${format(s.price)}`).join(" / ")}
          onConfirm={() => onSchedule(steps)}
        />
      </Line>
    </Sheet>
  );
}
