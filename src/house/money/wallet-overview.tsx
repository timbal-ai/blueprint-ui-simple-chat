import { useState } from "react";
import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { toast } from "@/house/controls/toast";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Sparkline, Meter } from "@/house/figures/marks";
import { dayMonth, minorCurrency, num, addDays, weekday, today as now, pctMoved, compact } from "@/house/format";
import { GlyphButton } from "@/house/controls/glyph-button";
import { save } from "@/house/confirm/save";
import { Play, Pause, CreditCard, ArrowLeft, ArrowRight, ChevronDown, Check, type IconComponent } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { type Account, type Action, type Entry, type Due, type Card, cardName, total } from "./ledger";
import { Desk, Head, Surface, Fact, Visibility } from "./finance-ui";
import { Row } from "./parts";
import { payoutDays } from "./finance-model";

export interface WalletOverviewProps extends Account {
  balance: number;
  today?: string;
  owner?: string;
  cards: readonly (Card & { account?: string })[];
  accounts?: readonly (Entry & { trend?: number[] })[];
  bills: readonly (Due & { account?: string; paused?: boolean; detail?: string })[];
  payouts: readonly (Due & { account?: string })[];
  onPause?: Action<{ id: string; paused: boolean }>;
  actions?: readonly { label: string; icon?: IconComponent; run: Action<string> }[];
}
export function WalletOverview({
  balance,
  cards,
  accounts,
  bills,
  payouts,
  currency,
  owner,
  today = now(),
  actions,
  onPause,
  ...desk
}: WalletOverviewProps) {
  const { wallet: s, common: c, desk: d } = words.work.money,
    { format, unit } = minorCurrency(currency);
  const [id, choose] = useState<string | undefined>(cards[0]?.id),
    [hidden, hide] = useState(false),
    [view, filter] = useState("all"),
    [cadence, plan] = useState("weekly"),
    [day, select] = useState(5),
    [week, turn] = useState(0);
  const card = cards.find((r) => r.id === id) ?? cards[0],
    account = accounts?.find((a) => a.id === card?.account) ?? accounts?.[0];
  const available = account?.amount ?? balance,
    previous = account?.trend?.[0];
  const belongs = (r: { account?: string }) => !r.account || r.account === account?.id;
  const charges = bills.filter(belongs),
    active = charges.filter((r) => !r.paused),
    incoming = payouts.filter(belongs);
  const schedule = payoutDays(incoming, cadence, day),
    next = schedule[0];
  const start = addDays(today, week * 7),
    end = addDays(start, 6),
    last = schedule.at(-1);
  const options = ["all", "week", "paused"] as const;
  const byView = (v: string) =>
    v === "paused"
      ? charges.filter((r) => r.paused)
      : v === "week"
        ? active.filter((r) => r.date >= today && r.date <= addDays(today, 6))
        : charges;
  const show = (n: number) => (hidden ? "••••" : format(n));
  const change = total(incoming) - total(active);
  const rest = cards.filter((r) => r !== card);
  const [busy, setBusy] = useState<string>();
  return (
    <Desk {...desk}>
      <div className="grid gap-4 @3xl:grid-cols-2">
        <Surface className="flex flex-col justify-between gap-4">
          <Head
            title={desk.label}
            icon={CreditCard}
            note={`${s.cards} · ${num(cards.length)}${accounts ? ` · ${d.account} · ${num(accounts.length)}` : ""}`}
          />
          {card ? (
            <>
              <div className="@container/fan mx-auto w-full max-w-md">
                <div className={cn("relative grid grid-cols-2 gap-2 py-2", rest.length <= 4 && "@sm/fan:block @sm/fan:h-32")}>
                  {rest.map((r, i) => (
                    <button
                      type="button"
                      key={r.id}
                      aria-label={cardName(r)}
                      onClick={() => {
                        choose(r.id);
                        turn(0);
                      }}
                      className={cn(
                        "flex min-w-0 flex-col rounded-xl border border-hairline p-3 text-left text-xs transition-transform hover:z-10 focus-visible:z-10 focus-visible:outline-brand motion-reduce:transition-none",
                        rest.length <= 4 &&
                          "@sm/fan:absolute @sm/fan:top-3 @sm/fan:aspect-video @sm/fan:w-2/5 @sm/fan:shadow-(--shadow-surface) @sm/fan:hover:-translate-y-1 @max-sm/fan:rotate-none!",
                        ["bg-ink text-card", "bg-card", "bg-surface-sunken", "bg-brand-tint text-ink"][i % 4],
                        i === rest.length - 1 && "items-end text-right",
                      )}
                      style={{
                        left: `${rest.length === 1 ? 30 : (i * 60) / (rest.length - 1)}%`,
                        rotate: rest.length <= 4 ? `${(i - (rest.length - 1) / 2) * 5}deg` : undefined,
                      }}
                    >
                      <span className="text-sm font-medium">{r.label}</span>
                      <span>{r.lastFour}</span>
                      <span
                        aria-hidden
                        className="mt-auto hidden h-4 w-6 items-center rounded border border-current opacity-60 before:h-px before:w-full before:bg-current @sm/fan:flex"
                      />
                    </button>
                  ))}
                </div>
                <div className="relative mx-auto mt-3 flex aspect-video w-4/5 max-w-64 flex-col justify-between overflow-hidden rounded-2xl bg-ink p-4 pb-7 text-card">
                  <svg
                    aria-hidden
                    viewBox="0 0 160 140"
                    className="pointer-events-none absolute inset-y-0 right-0 h-full text-card opacity-20"
                    fill="none"
                    stroke="currentColor"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <circle key={i} cx="154" cy="138" r={36 + i * 8} />
                    ))}
                  </svg>
                  <div className="flex items-center justify-between">
                    {card.label}
                    <CreditCard className="size-5" />
                  </div>
                  <div className="text-heading font-medium tracking-widest">•••• {card.lastFour}</div>
                  <span className="text-xs">{owner}</span>
                </div>
                <svg aria-hidden viewBox="0 0 300 46" className="relative mx-auto -mt-6 w-full max-w-76">
                  <path
                    d="M1 1H99Q109 1 116 8L119 11Q124 16 132 16H168Q176 16 181 11L184 8Q191 1 201 1H299V29Q299 45 283 45H17Q1 45 1 29Z"
                    fill="var(--surface-sunken)"
                    stroke="var(--hairline)"
                  />
                  <path d="M7 6V29Q7 39 17 39H283Q293 39 293 29V6" stroke="var(--ink-tertiary)" strokeDasharray="4 3" fill="none" />
                </svg>
              </div>
              <div className="text-center text-xs text-ink-secondary">
                {cardName(card)} · {account?.label}
              </div>
            </>
          ) : (
            c.empty
          )}
        </Surface>
        <div className="min-w-0 space-y-4">
          <Surface className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-ink-secondary">
                {c.balance}
                <Visibility hidden={hidden} change={hide} />
              </div>
              {accounts && account && (
                <DropdownMenu
                  align="end"
                  triggerLabel={`${d.account}: ${account.label}`}
                  trigger={
                    <>
                      {account.label}
                      <ChevronDown className="size-4" />
                    </>
                  }
                  triggerClassName="inline-flex items-center gap-1 rounded-lg p-1 text-body text-ink-secondary hover:text-ink focus-visible:outline-brand"
                  groups={[
                    {
                      items: accounts.map((a) => ({
                        id: a.id,
                        label: a.label,
                        icon: a.id === account.id ? <Check /> : undefined,
                        disabled: !cards.some((v) => v.account === a.id),
                        onSelect: () => {
                          choose(cards.find((r) => r.account === a.id)?.id);
                          turn(0);
                        },
                      })),
                    },
                  ]}
                />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Fact
                label={null}
                size="display"
                value={show(available)}
                note={previous && !hidden ? `${pctMoved(available / previous - 1)} · ${format(available - previous)}` : undefined}
              />
              {account?.trend && (
                <div className="w-28">
                  <Sparkline height={38} values={account.trend.map((v) => v - account.trend![0])} tone="brand" />
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {actions?.map(({ icon: Icon, label, run }) => (
                <Button
                  variant="secondary"
                  size="sm"
                  key={label}
                  leadingIcon={Icon ? <Icon /> : undefined}
                  loading={busy === label}
                  disabled={!!busy}
                  onClick={async () => {
                    setBusy(label);
                    try {
                      await run(account?.id ?? "");
                    } catch {
                      toast.error(words.confirm.failed);
                    } finally {
                      setBusy(undefined);
                    }
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>
          </Surface>
          <Surface>
            <Fact
              label={`${d.forecast} · ${dayMonth([today, ...active.map((r) => r.date), ...schedule.map((r) => r.date)].sort().at(-1)!)}`}
              size="large"
              value={show(available + change)}
              note={show(change)}
            />
            <Meter className="my-3 w-full" value={available / Math.max(1, available + total(incoming))} />
            <Row label={s.payouts} detail={num(schedule.length)}>
              {show(total(incoming))}
            </Row>
            <Row label={s.bills} detail={num(active.length)}>
              {show(-total(active))}
            </Row>
          </Surface>
        </div>
        <Surface className="space-y-4">
          <Fact label={s.bills} value={show(total(active))} note={account?.label} />
          <div className="flex justify-between rounded-xl bg-surface-sunken p-3">
            {Array.from({ length: 30 }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "size-1 rounded-full bg-ink-tertiary opacity-30",
                  active.some((r) => r.date === addDays(today, i)) && "scale-150 bg-ink opacity-100",
                )}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-ink-secondary">
            {[0, 14, 29].map((n) => (
              <span key={n}>{dayMonth(addDays(today, n))}</span>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {options.map((v) => (
              <Button size="sm" key={v} variant={view === v ? "primary" : "secondary"} onClick={() => filter(v)}>
                {d[v]} · {num(byView(v).length)}
              </Button>
            ))}
          </div>
          <div>
            {!byView(view).length && c.empty}
            {byView(view).map((r) => (
              <Row
                key={r.id}
                label={<span className="text-sm font-medium text-ink">{r.label}</span>}
                detail={`${dayMonth(r.date)} · ${r.detail ?? ""}`}
              >
                <div className="flex items-center gap-2">
                  {show(r.amount)}
                  {onPause && (
                    <GlyphButton
                      label={r.paused ? d.resume : d.pause}
                      onClick={() =>
                        void save({
                          send: async () => onPause({ id: r.id, paused: !r.paused }),
                          undo: async () => onPause({ id: r.id, paused: !!r.paused }),
                          done: c.saved,
                        })
                      }
                    >
                      {r.paused ? <Play /> : <Pause />}
                    </GlyphButton>
                  )}
                </div>
              </Row>
            ))}
          </div>
        </Surface>
        <Surface className="space-y-4">
          <Fact label={s.payouts} value={next ? show(next.amount) : c.empty} note={next && dayMonth(next.date)} />
          <SegmentedControl
            size="sm"
            aria-label={s.payouts}
            options={(["daily", "weekly", "monthly"] as const).map((v) => ({ value: v, label: d[v] }))}
            value={cadence}
            onValueChange={(v) => {
              plan(v);
              turn(0);
            }}
          />
          {cadence === "weekly" && (
            <div>
              <SegmentedControl
                size="sm"
                aria-label={d.period}
                options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: weekday(addDays("2026-01-04", n)).slice(0, 2) }))}
                value={String(day)}
                onValueChange={(v) => {
                  select(Number(v));
                  turn(0);
                }}
              />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {dayMonth(start)} – {dayMonth(end)}
            </span>
            <div className="flex gap-1">
              <GlyphButton label={d.back} disabled={!week} onClick={() => turn(week - 1)}>
                <ArrowLeft className="size-4" />
              </GlyphButton>
              <GlyphButton label={d.next} disabled={!last || last.date <= end} onClick={() => turn(week + 1)}>
                <ArrowRight className="size-4" />
              </GlyphButton>
            </div>
          </div>
          <div className="grid grid-cols-7 rounded-xl bg-surface-sunken p-1 text-center text-xs">
            {Array.from({ length: 7 }, (_, i) => {
              const date = addDays(start, i),
                p = schedule.find((r) => r.date === date);
              return (
                <div key={date} className={cn("space-y-1 rounded-lg py-2", p && "bg-card font-medium")}>
                  <div className="text-ink-secondary">{weekday(date).slice(0, 2)}</div>
                  <div>{date.slice(-2)}</div>
                  {p && <div className="text-brand">{hidden ? "••" : compact(p.amount / unit)}</div>}
                </div>
              );
            })}
          </div>
          <Row label={incoming[0]?.label ?? s.payouts} detail={`${num(schedule.length)} · ${account?.label ?? ""}`}>
            {show(total(incoming))}
          </Row>
        </Surface>
      </div>
    </Desk>
  );
}
