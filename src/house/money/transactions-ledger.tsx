import { useState } from "react";
import { dayMonth, dayMonthYear, minorCurrency, num } from "@/house/format";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Receipt, Download, CreditCard, Check, Clock } from "@/house/icons";
import { exportCsv } from "@/house/list/export-csv";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { cn } from "@/lib/utils";
import { Desk, Surface, Head, Fact, Flag } from "./finance-ui";
import { flowTotals } from "./finance-model";
import { type Account, type Action, type Due, type Entry, total } from "./ledger";
import { Row, Gauge, Change } from "./parts";

export interface Movement extends Due {
  account: string;
  details: string;
  time: string;
  state: "pending" | "settled" | "declined";
  items?: readonly Entry[];
  tax?: number;
  shipping?: number;
  steps?: readonly { label: string; date: string; done: boolean }[];
}
export interface TransactionsLedgerProps extends Account {
  rows: readonly Movement[];
  initialId?: string;
  onReceipt: Action<Movement>;
  onTrack?: Action<Movement>;
}
export function TransactionsLedger({ rows, currency, initialId, onReceipt, onTrack, ...desk }: TransactionsLedgerProps) {
  const { desk: s, common: c } = words.work.money,
    { format, unit } = minorCurrency(currency);
  const [id, pick] = useState(initialId ?? rows[0]?.id),
    [state, status] = useState(""),
    [direction, flow] = useState(""),
    [account, choose] = useState("");
  const accounts = [...new Set(rows.map((r) => r.account))];
  const states = ["pending", "settled", "declined"] as const;
  const directions = ["incoming", "outgoing"] as const;
  const sign = (r: Movement) => (r.amount > 0 ? "incoming" : "outgoing");
  const found = rows.filter((r) => !state || r.state === state);
  const signed = found.filter((r) => !direction || sign(r) === direction);
  const selected = signed.filter((r) => !account || r.account === account);
  const item = selected.find((r) => r.id === id);
  const days = [...new Set(selected.map((r) => r.date))].sort().reverse();
  const counted = selected.filter((r) => r.state !== "declined");
  const { incoming, outgoing, net } = flowTotals(counted);
  const amounts = (n: number) => (n > 0 ? "+" : "") + format(n);
  function chip(label: string, count: number, active: boolean, act: () => void) {
    return (
      <Button
        key={label}
        size="sm"
        variant="secondary"
        className={active ? "text-brand! ring-1 ring-brand font-medium" : undefined}
        aria-pressed={active}
        onClick={act}
      >
        {label} · {num(count)}
      </Button>
    );
  }
  const reset = () => {
    status("");
    flow("");
    choose("");
  };
  return (
    <Desk {...desk}>
      <Head
        title={desk.label}
        note={days.length ? `${dayMonth(days[days.length - 1])} – ${dayMonth(days[0])} · ${s.account}: ${account || s.all}` : c.empty}
        icon={CreditCard}
        actions={
          <>
            <Button variant="secondary" size="sm" disabled={!state && !direction && !account} onClick={reset}>
              {s.reset}
            </Button>
            <GlyphButton
              label={`${s.export} · ${num(selected.length)}`}
              disabled={!selected.length}
              onClick={() =>
                exportCsv(desk.label, selected, [
                  { header: s.reference, value: (r) => r.id },
                  { header: s.account, value: (r) => r.account },
                  { header: s.method, value: (r) => r.label },
                  { header: s.recent, value: (r) => r.date },
                  { header: c.amount, value: (r) => r.amount / unit },
                  { header: s.state, value: (r) => s[r.state] },
                ])
              }
            >
              <Download />
            </GlyphButton>
          </>
        }
      />
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-wrap gap-1">
          {chip(s.all, rows.length, !state && !direction && !account, reset)}
          {states.map((v) =>
            chip(
              s[v],
              rows.filter((r) => r.state === v && (!direction || sign(r) === direction) && (!account || r.account === account)).length,
              v === state,
              () => status(v === state ? "" : v),
            ),
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {directions.map((v) =>
            chip(s[v], found.filter((r) => sign(r) === v && (!account || r.account === account)).length, v === direction, () =>
              flow(v === direction ? "" : v),
            ),
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {accounts.map((v) => chip(v, signed.filter((r) => r.account === v).length, v === account, () => choose(v === account ? "" : v)))}
        </div>
      </div>
      <div className="grid items-start gap-4 @3xl:grid-cols-3">
        <div className="min-w-0 space-y-4 @3xl:col-span-2">
          <Surface className="grid gap-4 @lg:grid-cols-3">
            {[incoming, outgoing, net].map((v, i) => (
              <Fact
                key={i}
                label={[s.incoming, s.outgoing, s.net][i]}
                size={i === 2 ? "large" : "figure"}
                value={format(v)}
                note={`${words.work.money.finance.entries} · ${num(i === 2 ? counted.length : counted.filter((r) => sign(r) === directions[i]).length)}`}
              />
            ))}
          </Surface>
          <Surface className="max-h-96 overflow-y-auto">
            {!days.length && c.empty}
            {days.map((day) => (
              <div key={day}>
                <h3 className="sticky top-0 z-10 bg-card px-2 py-2 text-xs font-medium text-ink-secondary">{dayMonthYear(day)}</h3>
                {selected
                  .filter((r) => r.date === day)
                  .map((r) => (
                    <button
                      type="button"
                      key={r.id}
                      aria-pressed={id === r.id}
                      onClick={() => pick(id === r.id ? "" : r.id)}
                      className={cn(
                        "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-2 py-3 text-left hover:bg-fill focus-visible:outline-brand",
                        r.id === id && "bg-surface-sunken",
                      )}
                    >
                      <span className="grid size-8 place-items-center rounded-lg border border-hairline">{r.label[0]}</span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{r.label}</span>
                        <span className="text-xs text-ink-secondary">
                          {r.details} · {r.account}
                        </span>
                      </span>
                      <span className="text-right">
                        <span
                          className={cn(
                            "block font-medium tabular-nums",
                            r.amount > 0 && r.state !== "declined" && "text-success",
                            r.state === "declined" && "line-through",
                          )}
                        >
                          {amounts(r.amount)}
                        </span>
                        {r.state === "settled" ? (
                          <span className="text-xs text-ink-secondary">{r.time}</span>
                        ) : (
                          <Flag alert={r.state === "declined"}>{s[r.state]}</Flag>
                        )}
                      </span>
                    </button>
                  ))}
              </div>
            ))}
          </Surface>
          {outgoing > 0 && (
            <Surface>
              <h3 className="mb-2 text-heading font-medium">
                {s.breakdown} · {format(outgoing)}
              </h3>
              <div className="grid gap-x-5 @lg:grid-cols-2">
                {accounts.map((a) => {
                  const entries = counted.filter((r) => r.account === a && r.amount < 0),
                    value = -total(entries);
                  return value > 0 ? (
                    <Gauge key={a} label={`${a} · ${num(entries.length)}`} value={value} max={outgoing}>
                      {format(value)}
                    </Gauge>
                  ) : null;
                })}
              </div>
            </Surface>
          )}
        </div>
        <Surface className="space-y-4">
          {!item ? (
            <div className="space-y-2">
              <Receipt className="mb-3 size-6 text-ink-secondary" />
              <h3 className="text-heading font-medium">{s.choose}</h3>
              <p className="text-body text-ink-secondary">{words.work.money.finance.hint}</p>
            </div>
          ) : (
            <>
              <Head title={item.label} note={item.details} />
              <Fact
                size="display"
                label={<Flag alert={item.state === "declined"}>{s[item.state]}</Flag>}
                value={amounts(item.amount)}
                note={`${dayMonthYear(item.date)} · ${item.time}`}
              />
              {item.steps && (
                <div className="flex justify-between gap-1 border-y border-dash py-4">
                  {item.steps.map((step) => {
                    const Icon = step.done ? Check : Clock;
                    return (
                      <div key={step.label} className="text-xs">
                        <Icon className="mb-2 size-4" />
                        {step.label}
                        <div className="text-ink-secondary">{dayMonth(step.date)}</div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div>
                <Row label={s.reference}>{item.id}</Row>
                <Row label={s.account}>{item.account}</Row>
              </div>
              {item.items && (
                <>
                  <div className="border-y border-dashed border-dash py-3">
                    {item.items.map((r) => (
                      <Row key={r.id} label={r.label}>
                        {format(r.amount)}
                      </Row>
                    ))}
                  </div>
                  <div>
                    <Row label={s.subtotal}>{format(total(item.items))}</Row>
                    <Row label={s.shipping}>{format(item.shipping ?? 0)}</Row>
                    <Row label={s.tax}>{format(item.tax ?? 0)}</Row>
                    <Row label={c.total}>{format(Math.abs(item.amount))}</Row>
                  </div>
                </>
              )}
              <div className="flex flex-wrap gap-2">
                {onTrack && item.steps && <Change label={s.tracking} run={() => onTrack(item)} />}
                <Change label={words.work.money.finance.print} run={() => onReceipt(item)} />
              </div>
            </>
          )}
        </Surface>
      </div>
    </Desk>
  );
}
