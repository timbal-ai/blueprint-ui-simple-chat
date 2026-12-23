import { useRef, useState, type ReactNode } from "react";
import { toast } from "@/house/controls/toast";
import { Skeleton } from "@/stacks/ui/skeleton";
import { bestQuote, type ExchangeQuote } from "./finance-model";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ChartBar } from "@/house/icons";
import { CandleChart } from "@/house/charts/candle-chart";
import type { Candle } from "@/house/charts/candle-chart-model";
import { Select } from "@/house/controls/select";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { dayMonthYear, minorCurrency, pct, pctMoved, compact, num } from "@/house/format";
import { ArrowDownRight, ArrowUpRight, SortArrows } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { type Account, type Action, type Due, trade, parseUnits, unitText } from "./ledger";
import { Desk, Head, Flag, Surface, Money } from "./finance-ui";
import { Commit, Field, History, Row, type Point } from "./parts";

export interface Market {
  source: string;
  target: string;
  balance: number;
  quote: ExchangeQuote;
  targetBalance?: number;
  price?: number;
  targetPrice?: number;
  candles?: readonly Candle[];
}
export interface CryptoSwapProps extends Account, Market {
  history: readonly Point[];
  recent: readonly (Due & { detail?: string; currency?: string; failed?: boolean })[];
  network?: string;
  initialAmount?: number;
  markets?: readonly Market[];
  /** The supplied quote covers the initial amount. Request fresh routes after edits. */
  onQuote?: (market: Market, amount: number) => Promise<readonly ExchangeQuote[]>;
  onSwap: Action<{ quoteId: string; amount: number; received: number; source?: string; target?: string }>;
}
export function CryptoSwap(props: CryptoSwapProps & { allocation?: ReactNode; navigation?: ReactNode }) {
  const { swap: s, common: c, desk: d, notice } = words.work.money;
  const [selected, pick] = useState(""),
    [raw, setRaw] = useState(
      props.initialAmount === undefined ? "" : unitText(props.initialAmount, Math.log10(minorCurrency(props.source).unit)),
    ),
    [span, period] = useState("30");
  const markets = [props, ...(props.markets ?? [])];
  const pair = markets.find((r) => r.source + "/" + r.target === selected) ?? props;
  const { source, target, balance, targetBalance, candles, price, targetPrice } = pair;
  const serial = useRef(0);
  const [request, result] = useState<{ key: string; quote?: ExchangeQuote; failed?: boolean }>();
  const current = request?.key === pair.quote.id ? request : undefined;
  const quote = current?.quote ?? pair.quote;
  const pending = !!current && !current.failed && !current.quote;
  const from = minorCurrency(source),
    to = minorCurrency(target),
    fiat = minorCurrency(props.currency),
    digits = Math.log10(from.unit);
  const amount = parseUnits(raw, digits) ?? 0,
    received = trade(amount, quote.fee, quote.from, quote.to);
  const tolerance = quote.slippageBps ?? 50,
    minimum = trade(received, 0, 10000, 10000 - tolerance);
  const rate = quote.from > 0 ? `${num(1)} ${source} ≈ ${num((quote.to * from.unit) / (quote.from * to.unit), 6)} ${target}` : c.missing;
  const points = candles?.slice(-Number(span)),
    last = points?.at(-1),
    start = points?.[0]?.open;
  const reverse = markets.find((r) => r.source === target && r.target === source);
  async function set(text: string) {
    const token = ++serial.current;
    setRaw(text);
    const value = parseUnits(text, digits);
    if (!props.onQuote || !value || value > balance) {
      result(undefined);
      return;
    }
    const key = pair.quote.id;
    result({ key });
    try {
      const next = bestQuote(value, await props.onQuote(pair, value));
      if (!next) throw Error();
      if (token === serial.current) result({ key, quote: next });
    } catch {
      if (token !== serial.current) return;
      result({ key, failed: true });
      toast.error(words.confirm.failed);
    }
  }
  function choose(next?: Market) {
    if (next) {
      pick(`${next.source}/${next.target}`);
      set("");
    }
  }
  function selector(side: "source" | "target") {
    const options = [...new Set(markets.map((r) => r[side]))].map((value) => ({ label: value, value }));
    return options.length > 1 ? (
      <Select
        aria-label={side === "source" ? s.pay : s.receive}
        value={pair[side]}
        options={options}
        onValueChange={(v) =>
          choose(
            markets.find((r) => r[side] === v && (side === "source" ? r.target === target : r.source === source)) ??
              markets.find((r) => r[side] === v),
          )
        }
      />
    ) : (
      <Flag>{pair[side]}</Flag>
    );
  }
  const ranges = (
    <SegmentedControl
      size="sm"
      aria-label={d.period}
      options={["30", "90"].map((value) => ({ value, label: `${value} ${notice.days}` }))}
      value={span}
      onValueChange={period}
    />
  );
  return (
    <Desk label={props.label} className={props.className}>
      {props.navigation && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {props.navigation}
          {last && ranges}
        </div>
      )}
      <div className={props.allocation ? "grid gap-4 @3xl:grid-cols-2" : "grid gap-4 @3xl:grid-cols-5"}>
        <div className={props.allocation ? "min-w-0 space-y-4 @3xl:col-span-2" : "min-w-0 space-y-4 @3xl:col-span-3"}>
          {points && last ? (
            <>
              {!props.navigation && (
                <Head
                  icon={ChartBar}
                  title={`${source} · ${words.work.money.finance.market}`}
                  note={start ? `${span} ${notice.days} · ${pctMoved(last.close / start - 1)}` : undefined}
                  actions={ranges}
                />
              )}
              <CandleChart
                key={`${source}-${span}`}
                title={
                  props.navigation ? `${source} · ${props.label}${start ? ` · ${pctMoved(last.close / start - 1)}` : ""}` : props.label
                }
                points={points}
                marketTones
                height={props.allocation ? 168 : 376}
                renderPrice={(v) => (
                  <span className="text-display">
                    <Money value={fiat.format(v)} />
                  </span>
                )}
                format={fiat.format}
                formatAxis={(n) => compact(n / fiat.unit)}
              />
              {!props.allocation && (
                <Surface className="grid grid-cols-2 px-5 gap-4 @3xl:grid-cols-4">
                  {[d.high, d.low, d.volume, c.balance].map((label, i) => (
                    <div key={label}>
                      <div className="mb-1 text-xs text-ink-secondary">{label}</div>
                      <div className="text-heading font-medium">
                        <Money
                          value={
                            [
                              fiat.format(last.high),
                              fiat.format(last.low),
                              `${compact(last.volume)} ${source}`,
                              from.format(balance, true),
                            ][i]
                          }
                        />
                      </div>
                      {i === 3 && price && (
                        <span className="text-xs text-ink-secondary">{fiat.format(trade(balance, 0, from.unit, price))}</span>
                      )}
                    </div>
                  ))}
                </Surface>
              )}
            </>
          ) : (
            <Surface className="px-5">
              <Head title={props.label} note={rate} />
              <History points={props.history} currency={target} />
            </Surface>
          )}
        </div>
        <div className={props.allocation ? "contents" : "min-w-0 space-y-4 @3xl:col-span-2"}>
          <Surface className="flex flex-col gap-3 px-5 [&_footer>button]:w-full @3xl:row-span-2 [&_input]:min-h-11 [&_input]:text-heading!">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-heading">{s.act}</h3>
              {props.network && <Flag>{props.network}</Flag>}
            </div>
            <div className="rounded-xl bg-surface-sunken p-3">
              <div className="grid grid-cols-2 items-end gap-2">
                <Field
                  label={s.pay}
                  raw={raw}
                  set={set}
                  digits={digits}
                  error={amount > balance ? c.over : amount && !pending && !received ? s.small : undefined}
                />
                {selector("source")}
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-ink-secondary">
                <span>
                  {c.balance} · {from.format(balance, true)}
                </span>
                <div className="flex gap-1">
                  {[2, 1].map((n) => (
                    <Button key={n} variant="secondary" size="xs" onClick={() => set(unitText(Math.floor(balance / n), digits))}>
                      {n === 2 ? pct(0.5) : d.max}
                    </Button>
                  ))}
                </div>
              </div>
              {price !== undefined && <div className="text-xs text-ink-secondary">≈ {fiat.format(trade(amount, 0, from.unit, price))}</div>}
            </div>
            {reverse && (
              <div className="relative z-10 -my-5 flex justify-center">
                <GlyphButton label={d.reverse} onClick={() => choose(reverse)}>
                  <SortArrows className="size-4" />
                </GlyphButton>
              </div>
            )}
            <div className="rounded-xl bg-surface-sunken p-3">
              <div className="grid grid-cols-2 items-center gap-2">
                <div>
                  <div className="text-xs text-ink-secondary">{s.receive}</div>
                  <div className="text-2xl font-medium">
                    {pending ? <Skeleton height={28} /> : current?.failed ? "—" : num(received / to.unit, Math.log10(to.unit))}
                  </div>
                </div>
                {selector("target")}
              </div>
              <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-ink-secondary">
                {targetPrice !== undefined && !pending && !current?.failed && (
                  <span>≈ {fiat.format(trade(received, 0, to.unit, targetPrice))}</span>
                )}
                {targetBalance !== undefined && (
                  <span>
                    {c.balance} · {to.format(targetBalance, true)}
                  </span>
                )}
              </div>
            </div>
            {current?.failed ? (
              <Button variant="secondary" onClick={() => set(raw)}>
                {s.rate} · {d.reset}
              </Button>
            ) : (
              <div aria-busy={pending} className="flex flex-1 flex-col justify-evenly text-xs">
                {[
                  [s.rate, rate],
                  [s.fee, from.format(quote.fee, true)],
                  [d.slip, `${num(tolerance / 100, 2)}%`],
                  [d.minimum, to.format(minimum, true)],
                ].map(([label, value]) => (
                  <Row key={label} label={label}>{pending ? <Skeleton height={10} width={84} /> : value}</Row>
                ))}
              </div>
            )}
            <Commit
              key={quote.id}
              act={`${s.act} ${from.format(amount, true)}`}
              context={`${s.receive}: ${to.format(received, true)} · ${s.fee}: ${from.format(quote.fee, true)} · ${d.minimum}: ${to.format(minimum, true)}${props.allocation && targetBalance !== undefined ? ` · ${d.after}: ${from.format(balance - amount, true)}, ${to.format(targetBalance + received, true)}` : ""}`}
              disabled={
                pending || current?.failed || !received || amount > balance || source === target || !minimum || !bestQuote(amount, [quote])
              }
              run={async () => {
                await props.onSwap({ amount, received, quoteId: quote.id, source, target });
                set("");
              }}
            />
          </Surface>
          {props.allocation}
          <Surface className="px-5">
            <h3 className="mb-2 text-heading font-medium">{props.allocation ? d.recent : s.recent}</h3>
            {!props.recent.length && c.empty}
            {props.recent.map((r) => {
              const Icon = r.amount > 0 ? ArrowDownRight : ArrowUpRight;
              return (
                <div key={r.id} className="flex flex-wrap items-center gap-2 border-t border-hairline py-2">
                  <span className="grid size-7 place-items-center rounded-full bg-surface-sunken">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-20 flex-1 text-sm font-medium">
                    {r.label}
                    <div className="text-xs text-ink-secondary">{r.detail ?? dayMonthYear(r.date)}</div>
                  </div>
                  <div className="text-right">
                    <div className={r.failed ? "line-through" : r.amount > 0 ? "font-medium text-success" : "font-medium"}>
                      {r.amount > 0 ? "+" : ""}
                      {minorCurrency(r.currency ?? props.source).format(r.amount, true)}
                    </div>
                    {r.failed ? (
                      <Flag alert>{d.declined}</Flag>
                    ) : (
                      r.detail && <div className="text-xs text-ink-secondary">{dayMonthYear(r.date)}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </Surface>
        </div>
      </div>
    </Desk>
  );
}
