import { useRef, useState } from "react";
import { clampDay, describeDay, headings, monthStart, monthWeeks, moveDay, shiftMonth } from "@/house/controls/calendar-days";
import { dayMonth, minorCurrency, monthName, num, today } from "@/house/format";
import { ChevronLeft, ChevronRight } from "@/house/icons";
import { words } from "@/house/locale";
import { Change } from "@/house/money/parts";
import { IconButton } from "@/stacks/ui/icon-button";
import { cn } from "@/lib/utils";
import "@/styles/date-grid.css";
import { Line, Sheet, type Commit, type StockProps } from "./fields";
import { whole } from "./units";

export interface PriceCalendarProps extends StockProps {
  /** One-way fares indexed by local ISO day; missing days are unavailable. */
  fares: Readonly<Record<string, number>>;
  currency?: string;
  onContinue: Commit<{ from: string; to: string; total: number }>;
}

export function PriceCalendar({ fares, currency, onContinue, ...props }: PriceCalendarProps) {
  const t = words.parts.commerce.fares;
  const dates = Object.keys(fares).filter(d => whole(fares[d])).sort();
  const bounds = { min: dates[0], max: dates[dates.length - 1] };
  const [cursor, setCursor] = useState(bounds.min);
  const [hover, setHover] = useState<string>();
  const [range, setRange] = useState<string[]>([]);
  const grid = useRef<HTMLDivElement>(null);
  const { format, unit } = minorCurrency(currency);
  const short = (fare: number) => num(Math.round(fare / unit));
  if (!dates.length) return <Sheet {...props} empty>{null}</Sheet>;
  const active = clampDay(cursor || bounds.min, bounds);
  const month = monthStart(active);
  const [from, to] = range;
  const focus = hover ?? active;
  const last = to ?? focus;
  const low = Math.min(...dates.filter(d => monthStart(d) === month).map(d => fares[d]));
  const total = fares[from] + fares[to];
  function move(day: string) {
    setCursor(day);
    setHover(undefined);
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus());
  }
  return <Sheet {...props} detail={<div className="flex items-center gap-1">
    <IconButton variant="ghost" aria-label={t.previous} disabled={month <= monthStart(bounds.min)} onClick={() => move(clampDay(shiftMonth(active, -1), bounds))}><ChevronLeft /></IconButton>
    {monthName(month)}
    <IconButton variant="ghost" aria-label={t.next} disabled={month >= monthStart(bounds.max)} onClick={() => move(clampDay(shiftMonth(active, 1), bounds))}><ChevronRight /></IconButton>
  </div>}>
    <div ref={grid} role="grid" aria-label={monthName(month)} aria-multiselectable className="px-1 py-2 sm:px-3" onMouseLeave={() => setHover(undefined)}>
      <div role="row" className="grid h-8 grid-cols-7 text-center text-xs text-ink-secondary">
        {headings.map(h => <span role="columnheader" key={h.label} aria-label={h.label}>{h.short}</span>)}
      </div>
      {monthWeeks(month).filter(week => week.some(Boolean)).map((week, i) =>
        <div role="row" key={i} className="date-week fare-week grid grid-cols-7">
          {week.map((d, j) => {
            if (!d) return <span key={j} />;
            const available = whole(fares[d]);
            const endpoint = d === from || d === to;
            const band = from && last > from && d >= from && d <= last;
            const cheapest = fares[d] === low;
            return <button key={d} type="button" role="gridcell" tabIndex={active === d ? 0 : -1}
              aria-label={[describeDay(d), available ? format(fares[d]) : words.dateControls.unavailable, cheapest && t.low].filter(Boolean).join(", ")}
              aria-current={d === today() ? "date" : undefined} aria-disabled={!available} aria-selected={endpoint || !!(to && band)}
              className={!available ? "opacity-40" : undefined}
              data-endpoint={endpoint || undefined} data-preview={band && !to || undefined}
              data-band={band ? d === from ? "left" : d === last ? "right" : "middle" : undefined}
              data-round-left={!week[j - 1] || undefined} data-round-right={!week[j + 1] || undefined}
              onMouseEnter={() => setHover(d)} onFocus={() => setHover(undefined)}
              onClick={() => {
                if (!available) return;
                setCursor(d);
                setRange(!from || to || d <= from ? [d] : [from, d]);
              }}
              onKeyDown={e => {
                if (e.key === "Escape") setRange([]);
                const next = moveDay(d, e.key, e.shiftKey, bounds);
                if (next) { e.preventDefault(); e.stopPropagation(); move(next); }
              }}>
              <span>{num(Number(d.slice(-2)))}</span>
              {available && <small aria-hidden className={cn("text-xs", cheapest ? "font-medium text-success-text" : "text-ink-tertiary")}>{short(fares[d])}</small>}
            </button>;
          })}
        </div>)}
      <div className="flex justify-between gap-2 px-2 pt-2 text-xs text-ink-secondary">
        <span className="flex items-center gap-1"><i className="size-1.5 rounded-full bg-success-fill" />{t.low}</span>
        <span aria-live="polite">{dayMonth(focus)} · {format(fares[focus])}</span>
      </div>
    </div>
    <Line>
      <div aria-live="polite"><p className="text-xs text-ink-secondary">{to ? t.trip : from ? t.inbound : t.outbound}</p>
        {from && <p>{dayMonth(from)}{to && ` – ${dayMonth(to)}`}</p>}
        <p className="text-2xl font-medium">{format(to ? total : fares[from ?? focus])}</p>
      </div>
      <Change label={t.continue} disabled={!to || !whole(total)} run={() => onContinue({ from, to, total })} />
    </Line>
  </Sheet>;
}
