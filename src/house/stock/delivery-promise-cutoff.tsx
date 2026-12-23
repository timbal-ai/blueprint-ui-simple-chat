import { GlyphButton } from "@/house/controls/glyph-button";
import { CopySheets } from "@/house/icons";
import { Refresh } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { Clock, Cart, Truck, MapPin } from "@/house/icons";
import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { num, day, dayMonthYear } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { TimeInput } from "@/stacks/ui/time-input";
import { cutoffOptions, promiseDates } from "./commerce";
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

export function DeliveryPromiseCutoff({
  date,
  time,
  cutoff,
  transitWeekdays,
  holidays,
  ...props
}: DeliveryPromiseCutoffProps) {
  const { promise: t, common: c } = words.work.stock;
  const [when, setWhen] = useState(date);
  const [hour, setHour] = useState(time);
  const result = promiseDates(when, hour, cutoff, transitWeekdays, holidays);
  const tools = words.work.stock.tools;
  const minutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  const delta = minutes(cutoff) - minutes(hour);
  const answer = result
    ? `${props.label} · ${dayMonthYear(when)} ${hour} → ${t.dispatch}: ${dayMonthYear(result.dispatch)} → ${t.arrival}: ${dayMonthYear(result.arrival)}`
    : "";
  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(answer);
      toast.success(t.copied);
    } catch {
      toast.error(words.confirm.failed);
    }
  }
  return (
    <Sheet
      block
      mark={<Clock aria-hidden />}
      {...props}
      state={
        <StatusBadge tone={result && delta <= 0 ? "warning" : "neutral"}>
          {!result ? t.invalid : delta <= 0 ? tools.passed : `${num(delta)} ${tools.minutes}`}
        </StatusBadge>
      }
    >
      <Line className="m-4 rounded-xl bg-surface-sunken">
        <Fact name={tools.time}>
          <span className="text-2xl">{hour}</span>
          <p className="text-xs">
            {t.cutoff} · {cutoff}
          </p>
        </Fact>
        <div className="min-w-36 flex-1">
          <DateField name={c.date} date={when} onChange={setWhen} />
        </div>
        <TimeInput aria-label={t.order} value={hour} onValueChange={setHour} hourCycle={24} step={5} />
        <div className="flex basis-full flex-wrap items-center justify-end gap-1">
          {tools.try}
          {cutoffOptions(cutoff).map((v) => (
            <Button
              key={v}
              variant={v === hour ? "outline" : "ghost"}
              size="sm"
              aria-pressed={v === hour}
              onClick={() => setHour(v)}
            >
              {v}
            </Button>
          ))}
        </div>
      </Line>
      <div aria-live="polite" className="m-4 rounded-xl bg-surface-sunken p-4">
        {result ? (
          <ol>
            {[
              { Mark: Cart, title: t.order, date: day(when), info: hour },
              {
                Mark: Truck,
                title: t.dispatch,
                date: day(result.dispatch),
                info: result.reason === "holiday" ? words.parts.commerce.checkout.holiday : t[result.reason],
              },
              {
                Mark: MapPin,
                title: t.arrival,
                date: day(result.arrival),
                info: `${tools.business} · ${num(transitWeekdays)}`,
              },
            ].map(({ Mark, title, date, info }) => (
              <li
                key={title}
                className="relative flex items-start gap-3 pb-5 last:pb-0 not-last:before:absolute not-last:before:inset-y-0 not-last:before:left-4 not-last:before:border-l not-last:before:border-hairline"
              >
                <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-card">
                  <Mark aria-hidden className="size-4" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-xs text-ink-secondary">{info}</p>
                </div>
                <span className="text-right text-xs text-ink-secondary">{date}</span>
              </li>
            ))}
          </ol>
        ) : (
          <span className="text-destructive">{t.invalid}</span>
        )}
      </div>
      <Line>
        <span className="text-ink-secondary">{answer}</span>
        {(when !== date || hour !== time) && (
          <GlyphButton
            label={c.reset}
            variant="ghost"
            onClick={() => {
              setHour(time);
              setWhen(date);
            }}
          >
            <Refresh />
          </GlyphButton>
        )}
        <GlyphButton label={t.copy} disabled={!result} onClick={() => void copy()}>
          <CopySheets />
        </GlyphButton>
      </Line>
    </Sheet>
  );
}
