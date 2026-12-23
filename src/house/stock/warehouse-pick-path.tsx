import { GlyphButton } from "@/house/controls/glyph-button";
import { Pencil } from "@/house/icons";
import { MapPin } from "@/house/icons";
import { useState } from "react";
import { num, time } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { NumberInput } from "@/stacks/ui/number-input";
import { StockMeter, Line, Sheet, Submit, type Commit, type StockProps } from "./fields";
import { pickSummary, whole, type Quantities, type Stop } from "./units";

export interface WarehousePickPathProps extends StockProps {
  /** Walking order, one stop per grid location. */
  stops: readonly Stop[];
  initialCounts?: Quantities;
  onSubmit: Commit<Quantities>;
}

export function WarehousePickPath({ stops, initialCounts, onSubmit, ...props }: WarehousePickPathProps) {
  const { pick: t, common: c } = words.work.stock;
  const [counts, setCounts] = useState<Quantities>(initialCounts ?? {});
  const [recordedAt, setTimes] = useState<Record<string, string>>({});
  const [edit, setEdit] = useState<string>();
  const [draft, setDraft] = useState<number>();
  const { lines, next, picked, short } = pickSummary(stops, counts);
  const current = lines.find((l) => l.id === edit) ?? next;
  const quantity = draft ?? current?.count ?? current?.units ?? 0;
  const valid = whole(quantity) && quantity <= (current?.units ?? 0);
  const total = stops.reduce((n, s) => n + s.units, 0);
  const tools = words.work.stock.tools;
  const summary = `${t.picked}: ${num(picked)} / ${num(total)} · ${c.short}: ${num(short)}`;
  const columns = 1 + Math.max(0, ...stops.map((s) => s.aisle));
  const rows = 1 + Math.max(0, ...stops.map((s) => s.shelf));
  const x = (s: Stop) => 50 + 100 * s.aisle;
  const y = (s: Stop) => 30 + 60 * s.shelf;
  const path = stops
    .map((s, i) => {
      const prior = stops[i - 1];
      if (!prior) return `M${x(s)} ${y(s)}`;
      if (s.aisle === prior.aisle) return `V${y(s)}`;
      const crossing = y(prior) + (s.shelf < prior.shelf ? -28 : 28);
      return `V${crossing} H${x(s)} V${y(s)}`;
    })
    .join(" ");

  return (
    <Sheet
      block
      mark={<MapPin aria-hidden />}
      {...props}
      empty={!stops.length}
      detail={
        <span role="status" className="text-ink-secondary">
          {summary}
        </span>
      }
    >
      <div className="grid gap-4 p-4 @2xl:grid-cols-2">
        <div className="flex min-w-0 flex-col justify-between gap-5 rounded-xl bg-surface-sunken p-4">
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-heading font-medium">{tools.plan}</span>
            <span className="text-xs text-ink-secondary">{[tools.dock, ...stops.map((s) => s.bay)].join(" → ")}</span>
          </div>
          <svg
            role="img"
            aria-label={`${t.route}: ${stops.map((s) => s.bay).join(" → ")}`}
            viewBox={`0 0 ${columns * 100} ${rows * 60}`}
            className="mx-auto max-h-52 w-full"
          >
            {Array.from({ length: columns * rows }, (_, i) => (
              <g
                key={i}
                transform={`translate(${(i % columns) * 100} ${Math.floor(i / columns) * 60})`}
                className="fill-current text-fill"
              >
                <rect x="4" y="10" width="22" height="40" rx="4" />
                <rect x="74" y="10" width="22" height="40" rx="4" />
              </g>
            ))}
            <path
              d={path}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 3"
              className="text-ink-tertiary"
            />
            {lines.map((s, i) => (
              <g key={s.id} transform={`translate(${x(s)} ${y(s)})`}>
                <text x="-34" dy=".35em" textAnchor="middle" className="fill-ink text-xs">
                  {s.bay}
                </text>
                <circle
                  r="16"
                  className={s === current ? "fill-brand-ink" : s.recorded ? "fill-ink" : "fill-card stroke-ink-tertiary"}
                />
                <text textAnchor="middle" dy=".35em" className={s === current || s.recorded ? "fill-card" : "fill-ink"}>
                  {num(i + 1)}
                </text>
              </g>
            ))}
          </svg>
          <div>
            <p>{summary}</p>
            <StockMeter used={picked} total={total} />
          </div>
        </div>
        <div className="min-w-0 space-y-2">
          {current ? (
            <Line className="rounded-xl border border-brand">
              <div className="basis-full">
                <p className="text-xs text-ink-secondary">
                  {tools.step} {num(lines.indexOf(current) + 1)} · {num(current.units)} {c.units}
                </p>
                <p className="text-2xl font-medium">
                  {current.bay} · {current.label}
                </p>
              </div>
              <div className="w-40">
                <NumberInput aria-label={t.count} value={quantity} min={0} max={current.units} onValueChange={setDraft} />
              </div>
              <Button
                size="sm"
                disabled={!valid}
                onClick={() => {
                  setTimes({ ...recordedAt, [current.id]: time(new Date().toISOString()) });
                  setCounts({ ...counts, [current.id]: quantity });
                  setDraft(undefined);
                  setEdit(undefined);
                }}
              >
                {quantity < current.units ? t.shortage : t.next}
              </Button>
              {valid && current.units > quantity && (
                <span className="basis-full text-xs">
                  {c.short}: {num(current.units - quantity)} · {current.bay}
                </span>
              )}
              {!valid && (
                <span role="alert" className="text-destructive">
                  {c.invalid}
                </span>
              )}
            </Line>
          ) : (
            <Line>{t.done}</Line>
          )}
          {lines.map((s, i) => (
            <Line key={s.id} className="rounded-xl bg-surface-sunken py-3">
              <span className={s === current ? "font-medium text-brand" : "text-ink-secondary"}>
                {num(i + 1)} · {s.bay}
              </span>
              <span className="min-w-20 flex-1 text-sm font-medium">
                {s.label}
                <span className="block text-xs font-normal text-ink-secondary">
                  {s.id}
                  {recordedAt[s.id] && ` · ${tools.counted} ${recordedAt[s.id]}`}
                </span>
              </span>
              {s.short > 0 && (
                <span className="text-destructive">
                  {c.short}: {num(s.short)}
                </span>
              )}
              {s.recorded ? (
                <div className="flex items-center gap-1 text-ink-secondary">
                  {num(s.count)} / {num(s.units)}
                  <GlyphButton
                    variant="ghost"
                    size="sm"
                    label={`${t.edit} ${s.bay}`}
                    onClick={() => {
                      setEdit(s.id);
                      setDraft(undefined);
                    }}
                  >
                    <Pencil />
                  </GlyphButton>
                </div>
              ) : (
                <span className="text-ink-secondary">
                  {t.pending}: {num(s.units)}
                </span>
              )}
            </Line>
          ))}
        </div>
      </div>
      <Line>
        <span>
          {current
            ? `${tools.step} ${num(lines.indexOf(current) + 1)} / ${num(stops.length)} · ${current.bay} · ${current.label}`
            : summary}
        </span>
        <Submit act={t.finish} detail={summary} disabled={!!current || !lines.length} onConfirm={() => onSubmit(counts)} />
      </Line>
    </Sheet>
  );
}
