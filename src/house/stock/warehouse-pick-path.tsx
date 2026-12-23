import { useState } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Count, Fact, Line, Sheet, Submit, type Commit, type StockProps } from "./fields";
import { pickSummary, whole, type Quantities, type Stop } from "./units";

export interface WarehousePickPathProps extends StockProps {
  /** Walking order, one stop per grid location. */
  stops: readonly Stop[];
  onSubmit: Commit<Quantities>;
}

export function WarehousePickPath({ stops, onSubmit, ...props }: WarehousePickPathProps) {
  const { pick: t, common: c } = words.work.stock;
  const [counts, setCounts] = useState<Quantities>({});
  const [edit, setEdit] = useState<string>();
  const [draft, setDraft] = useState<number>();
  const { lines, next, picked, short } = pickSummary(stops, counts);
  const current = lines.find(l => l.id === edit) ?? next;
  const quantity = draft ?? current?.count ?? current?.units ?? 0;
  const valid = whole(quantity) && quantity <= (current?.units ?? 0);
  const summary = `${t.picked}: ${num(picked)} · ${c.short}: ${num(short)}`;
  const columns = 1 + Math.max(0, ...stops.map(s => s.aisle));
  const rows = 1 + Math.max(0, ...stops.map(s => s.shelf));
  const x = (s: Stop) => 50 + 100 * s.aisle;
  const y = (s: Stop) => 30 + 60 * s.shelf;
  const path = stops.map((s, i) => {
    const prior = stops[i - 1];
    if (!prior) return `M${x(s)} ${y(s)}`;
    if (s.aisle === prior.aisle) return `V${y(s)}`;
    const crossing = y(prior) + (s.shelf < prior.shelf ? -28 : 28);
    return `V${crossing} H${x(s)} V${y(s)}`;
  }).join(" ");

  return <Sheet {...props} empty={!stops.length} detail={<span role="status" className="text-ink-secondary">{summary}</span>}>
    <div className="p-4">
      <svg role="img" aria-label={`${t.route}: ${stops.map(s => s.bay).join(" → ")}`} viewBox={`0 0 ${columns * 100} ${rows * 60}`} className="mx-auto max-h-52 w-full">
        {Array.from({ length: columns * rows }, (_, i) =>
          <g key={i} transform={`translate(${i % columns * 100} ${Math.floor(i / columns) * 60})`} className="fill-current text-fill">
            <rect x="4" y="10" width="22" height="40" rx="4" /><rect x="74" y="10" width="22" height="40" rx="4" />
          </g>)}
        <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" className="text-ink-tertiary" />
        {lines.map((s, i) => <g key={s.id} transform={`translate(${x(s)} ${y(s)})`}>
          <circle r="16" className={s === current ? "fill-brand-ink" : s.recorded ? "fill-ink" : "fill-card stroke-ink-tertiary"} />
          <text textAnchor="middle" dy=".35em" className={s === current || s.recorded ? "fill-card" : "fill-ink"}>{num(i + 1)}</text>
        </g>)}
      </svg>
    </div>
    {current ? <Line>
      <div className="flex-1 max-sm:basis-full"><Fact name={`${t.bay} ${current.bay} · ${num(current.units)}`}>{current.label}</Fact></div>
      <Count name={t.count} value={quantity} invalid={!valid} onChange={setDraft} />
      <Button size="sm" disabled={!valid} onClick={() => {
        setCounts({ ...counts, [current.id]: quantity }); setDraft(undefined); setEdit(undefined);
      }}>{quantity < current.units ? t.shortage : t.next}</Button>
      {!valid && <span role="alert" className="text-destructive">{c.invalid}</span>}
    </Line> : <Line><span>{t.done}</span><Submit act={t.finish} detail={summary} disabled={!lines.length} onConfirm={() => onSubmit(counts)} /></Line>}
    {lines.map((s, i) => <Line key={s.id} className="py-2">
      <span className={s === current ? "font-medium text-brand" : "text-ink-secondary"}>{num(i + 1)} · {s.bay}</span>
      <span className="min-w-20 flex-1">{s.label}</span>
      {s.short > 0 && <span className="text-destructive">{c.short}: {num(s.short)}</span>}
      {s.recorded ? <Button variant="secondary" size="xs" aria-label={`${t.edit} ${s.bay}`} onClick={() => { setEdit(s.id); setDraft(undefined); }}>{num(s.count)} / {num(s.units)} · {t.edit}</Button>
        : <span className="text-ink-secondary">{t.pending}: {num(s.units)}</span>}
    </Line>)}
  </Sheet>;
}
