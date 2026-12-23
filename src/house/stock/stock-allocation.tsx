import { GlyphButton } from "@/house/controls/glyph-button";
import { Refresh } from "@/house/icons";
import { Truck } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { cn } from "@/lib/utils";
import { useState } from "react";

import { daysBetween, dayMonthYear, num, today } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";

import { StockMeter, Count, Fact, Line, Sheet, Submit, type Commit, type StockProps } from "./fields";
import { distribute, type DatedStock, type Named, type Quantities } from "./units";

export type StockAllocationProps = StockProps & {
  /** Source stock, receipt, or requested pick quantity. */
  units: number;
  onConfirm: Commit<Quantities>;
} & (
    | {
        mode: "transfer";
        source?: string;
        rows: readonly (Named & { weekly?: number; stock?: number; location?: string })[];
      }
    | { mode: "orders"; receipt?: string; rows: readonly DatedStock[] }
    | { mode: "lots"; rows: readonly DatedStock[]; today?: string }
  );

/** Quarantine excludes lots from this pick only. Key by receipt, transfer or pick. */
export function StockAllocation(props: StockAllocationProps) {
  const { mode, label, units } = props;
  const { common: c, allocation: t } = words.work.stock;
  const [preview, plan] = useState(mode === "transfer");
  const tools = words.work.stock.tools;
  const [priority, setPriority] = useState<string>();
  const [held, setHeld] = useState<string[]>([]);
  const [amounts, setAmounts] = useState<Quantities>({});
  const { lines, left, used, split, valid } = distribute(
    units,
    props.mode === "transfer"
      ? { ...props, amounts }
      : props.mode === "orders"
        ? { ...props, priority }
        : { ...props, today: props.today ?? today(), held },
  );
  const lots = mode === "lots";
  const soonest = lines.find((l) => !l.expired && !l.held && l.capacity)?.date;
  const state =
    mode === "transfer"
      ? left < 0
        ? `${c.over} ${num(-left)}`
        : `${tools.unassigned} ${num(left)}`
      : !preview
        ? `${lots ? t.needed : t.received} ${num(units)}`
        : lots
          ? `${num(used)} ${tools.of} ${num(units)} ${tools.planned}`
          : tools.preview;
  const waiting = lines.reduce((sum, l) => sum + l.remaining, 0);
  const summary =
    left < 0
      ? `${c.over}: ${num(-left)}`
      : mode === "transfer"
        ? `${t.keep}: ${num(left)}`
        : lots
          ? left
            ? `${c.short}: ${num(left)}`
            : `${num(used)} ${tools.of} ${num(units)} ${tools.planned}`
          : `${t.waiting}: ${num(waiting)} · ${c.left}: ${num(left)}`;
  function reset() {
    setPriority(undefined);
    setHeld([]);
    setAmounts({});
    plan(mode === "transfer");
  }
  const details = lines
    .filter((l) => l.units)
    .map((l) => `${l.label} × ${num(l.units)}`)
    .join(" · ");
  return (
    <Sheet
      block
      mark={<Truck aria-hidden />}
      {...props}
      empty={!lines.length}
      state={
        <StatusBadge
          tone={left < 0 || (lots && preview && left > 0) ? "warning" : "neutral"}
          progress={preview && used > 0 ? (left === 0 ? "complete" : "partial") : "none"}
        >
          {state}
        </StatusBadge>
      }
    >
      {props.mode === "transfer" ? (
        <div className="grid gap-4 p-4 @2xl:grid-cols-3">
          <div className="flex min-w-0 flex-col justify-between gap-5 rounded-xl bg-surface-sunken p-4">
            <Fact name={tools.source}>{props.source ?? label}</Fact>
            <Fact name={c.left}>
              <span className={left < 0 ? "text-display text-destructive" : "text-display"}>{num(left)}</span>
            </Fact>
            <div>
              {t.give} · {num(used)} / {num(units)}
              <StockMeter used={used} total={units} />
            </div>
          </div>
          {props.rows.map((row, i) => (
            <div key={row.id} className="min-w-0 space-y-4 rounded-xl bg-surface-sunken p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <Fact name={row.location ?? row.id}>{row.label}</Fact>
                {row.weekly !== undefined && (
                  <span className="text-xs text-ink-secondary">
                    {num(row.weekly)} {tools.week}
                  </span>
                )}
              </div>
              <Count
                label={t.give}
                wide
                name={`${row.label} · ${c.units}`}
                value={amounts[row.id] ?? 0}
                invalid={lines[i].invalid || (left < 0 && lines[i].units > 0)}
                onChange={(n) => setAmounts({ ...amounts, [row.id]: n })}
              />
              {row.stock !== undefined && (
                <div className="flex justify-between gap-2 border-t border-hairline pt-3">
                  <Fact name={c.stock}>{num(row.stock)}</Fact>
                  <Fact name={tools.after}>
                    {num(row.stock)} → {num(row.stock + lines[i].units)}
                  </Fact>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className={lots ? "p-4" : "grid gap-4 p-4 @2xl:grid-cols-3"}>
          {props.mode === "orders" && (
            <div className="flex flex-col justify-between gap-4 rounded-xl bg-surface-sunken p-4">
              <Fact name={props.receipt ?? t.received}>
                <span className="text-2xl font-medium">{num(units)}</span>{" "}
                <span className="text-body font-normal text-ink-secondary">{c.units}</span>
              </Fact>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: Math.min(24, Math.max(0, units)) }, (_, i) => {
                  let n = i;
                  const owner = preview && lines.find((l) => (n -= l.units) < 0);
                  return (
                    <span key={i} className="rounded-lg border border-dashed border-hairline bg-card p-2 text-xs">
                      {owner ? owner.id : "—"}
                    </span>
                  );
                })}
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setPriority(undefined);
                  plan(true);
                }}
              >
                {t.oldest}
              </Button>
            </div>
          )}
          <div className="@container min-w-0 @2xl:col-span-2">
            <div aria-hidden className="hidden items-center gap-2 px-2 pb-2 text-xs text-ink-secondary @xl:flex">
              <span className="flex-1">{lots ? tools.lot : words.work.stock.orders.order}</span>
              {lots && <span className="w-24">{t.expires}</span>}
              <span className="w-16 text-center">{lots ? c.stock : t.ordered}</span>
              <span className="w-20 text-center">{lots ? t.take : t.give}</span>
              <span className="w-20 text-center">{lots ? c.left : t.waiting}</span>
              <span className="w-28 text-center">{lots ? t.hold : ""}</span>
            </div>
            {lines.map((line) => {
              const row = props.rows.find((r) => r.id === line.id);
              const days = props.mode === "lots" && line.date ? daysBetween(props.today ?? today(), line.date) : undefined;
              const short = !lots && preview && line.remaining > 0;
              const earliest = lots && !line.held && line.date === soonest && line.capacity > 0;
              return (
                <Line
                  key={line.id}
                  className={cn(
                    "items-start justify-start gap-2 rounded-xl px-2 py-4 @xl:flex-nowrap @xl:items-center",
                    (short || earliest) && "bg-surface-sunken",
                  )}
                >
                  <div className="min-w-0 basis-full @xl:flex-1">
                    <p className="text-sm font-medium text-ink">{line.label}</p>
                    {line.date && (
                      <p className="mt-1 text-xs text-ink-secondary">
                        {lots ? t.expires : t.ordered} · {dayMonthYear(line.date)}
                      </p>
                    )}
                    {row?.due && (
                      <p className="text-xs text-ink-secondary">
                        {tools.due} · {dayMonthYear(row.due)}
                      </p>
                    )}
                    {row?.location && <p className="text-xs text-ink-secondary">{row.location}</p>}
                  </div>
                  {days !== undefined && (
                    <div className="basis-full @xl:w-24 @xl:basis-auto">
                      <span className="text-xs text-ink-secondary @xl:sr-only">{t.expires} </span>
                      {earliest ? (
                        <StatusBadge tone={days <= 5 ? "warning" : "neutral"}>
                          {num(days)} {tools.days}
                        </StatusBadge>
                      ) : days < 0 ? (
                        t.expired
                      ) : (
                        `${num(days)} ${tools.days}`
                      )}
                    </div>
                  )}
                  <div className="w-16 text-center">
                    <span className="block text-xs text-ink-secondary @xl:sr-only">{lots ? c.stock : t.ordered}</span>
                    {num(line.capacity)}
                  </div>
                  <div className="w-20 text-center">
                    <span className="block text-xs text-ink-secondary @xl:sr-only">{lots ? t.take : t.give}</span>
                    <span className="text-sm font-medium">{preview ? num(line.units) : "—"}</span>
                    {lots && <StockMeter total={line.capacity} used={preview ? line.units : 0} />}
                  </div>
                  <div className="w-20 text-center">
                    <span className="block text-xs text-ink-secondary @xl:sr-only">{lots ? c.left : t.waiting}</span>
                    {short ? (
                      <StatusBadge tone="warning">
                        {c.short} {num(line.remaining)}
                      </StatusBadge>
                    ) : (
                      num(preview ? line.remaining : line.capacity)
                    )}
                  </div>
                  <div className="flex basis-full justify-end @xl:w-28 @xl:basis-auto @xl:justify-center">
                    {lots ? (
                      line.expired ? (
                        <span className="text-destructive">{t.expired}</span>
                      ) : (
                        <Checkbox
                          className="min-h-11 items-center!"
                          label={
                            <span className="@xl:sr-only">
                              {t.hold}
                              <span className="sr-only"> · {line.label}</span>
                            </span>
                          }
                          checked={line.held}
                          onCheckedChange={(on) => setHeld(on ? [...held, line.id] : held.filter((id) => id !== line.id))}
                        />
                      )
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        aria-pressed={priority === line.id}
                        onClick={() => {
                          setPriority(priority === line.id ? undefined : line.id);
                          plan(true);
                        }}
                      >
                        {priority === line.id ? t.oldest : t.first}
                      </Button>
                    )}
                  </div>
                </Line>
              );
            })}
          </div>
        </div>
      )}
      <Line>
        <div
          aria-live="polite"
          className={
            preview && (left < 0 || (lots && left) || lines.some((l) => l.invalid))
              ? "text-destructive"
              : "text-ink-secondary"
          }
        >
          {preview
            ? lines.some((l) => l.invalid)
              ? c.invalid
              : lots && !left
                ? details
                : summary
            : `${tools.unassigned} · ${num(units)}`}
          {lots && preview && left > 0 && <p className="text-xs">{details}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(preview || held.length > 0) && (
            <GlyphButton label={c.reset} variant="ghost" onClick={reset}>
              <Refresh />
            </GlyphButton>
          )}
          {lots && !preview ? (
            <Button onClick={() => plan(true)}>{tools.suggest}</Button>
          ) : (
            <Submit
              act={mode === "transfer" && used ? `${t.transfer} · ${num(used)}` : t[mode]}
              detail={`${label} · ${details} · ${summary}`}
              disabled={!valid || !preview}
              onConfirm={() => props.onConfirm(split)}
            />
          )}
        </div>
      </Line>
    </Sheet>
  );
}
