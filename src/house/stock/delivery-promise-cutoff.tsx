import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { day, dayMonthYear } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { TimeInput } from "@/stacks/ui/time-input";
import { promiseDates } from "./commerce";
import { DateField, Fact, Line, Sheet, type StockProps } from "./fields";

export interface DeliveryPromiseCutoffProps extends StockProps {
  /** Local warehouse date and times: YYYY-MM-DD and HH:MM. */
  date: string;
  time: string;
  cutoff: string;
  transitWeekdays: number;
  /** Warehouse-local ISO dates excluded from both dispatch and transit. */
  holidays?: readonly string[];
}

export function DeliveryPromiseCutoff({ date, time, cutoff, transitWeekdays, holidays, ...props }: DeliveryPromiseCutoffProps) {
  const { promise: t, common: c } = words.work.stock;
  const [when, setWhen] = useState(date);
  const [hour, setHour] = useState(time);
  const result = promiseDates(when, hour, cutoff, transitWeekdays, holidays);
  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(`${t.dispatch}: ${dayMonthYear(result.dispatch)} · ${t.arrival}: ${dayMonthYear(result.arrival)}`);
      toast.success(t.copied);
    } catch { toast.error(words.confirm.failed); }
  }
  return <Sheet {...props} detail={<span className="text-ink-secondary">{t.cutoff} · {cutoff}</span>}>
    <Line>
      <div className="min-w-36 flex-1"><DateField name={c.date} date={when} onChange={setWhen} /></div>
      <TimeInput aria-label={t.order} value={hour} onValueChange={setHour} hourCycle={24} step={15} />
    </Line>
    <div aria-live="polite" className="px-4 py-4">
      {result ? <div className="flex flex-wrap items-center justify-between gap-3">
        <Fact name={t.dispatch}>{day(result.dispatch)}</Fact>
        <span aria-hidden className="h-px flex-1 bg-hairline" />
        <Fact name={t.arrival}><span className="text-heading">{day(result.arrival)}</span></Fact>
      </div> : <span className="text-destructive">{t.invalid}</span>}
    </div>
    <Line><span className="text-ink-secondary">{result && (result.reason === "holiday" ? words.parts.commerce.checkout.holiday : t[result.reason])}</span>
      <Button size="sm" disabled={!result} onClick={() => void copy()}>{t.copy}</Button>
    </Line>
  </Sheet>;
}
