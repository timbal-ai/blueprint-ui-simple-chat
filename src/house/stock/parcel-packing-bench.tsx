import { useId, useState } from "react";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Line, Sheet, Submit, type Commit, type StockProps } from "./fields";
import { loads, type Carton, type ParcelItem } from "./units";

export interface ParcelPackingBenchProps extends StockProps {
  boxes: readonly Carton[];
  /** One row per physical item, each assigned to an initial box. */
  items: readonly ParcelItem[];
  onSeal: Commit<Record<string, string>>;
}

export function ParcelPackingBench({ boxes, items, onSeal, ...props }: ParcelPackingBenchProps) {
  const { pack: t, common: c } = words.work.stock;
  const id = useId();
  const [moves, setMoves] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [drag, setDrag] = useState<string>();
  const [target, setTarget] = useState<string>();
  const packed = items.map(i => ({ ...i, box: moves[i.id] ?? i.box }));
  const { lines, valid } = loads(boxes, packed);
  const grams = (value: number) => `${num(value)} ${t.weight}`;
  const options = boxes.map(b => ({ value: b.id, label: b.label }));

  function move(ids: string[], box: string) {
    const moved = packed.filter(i => ids.includes(i.id) && i.box !== box);
    if (!moved.length) return;
    setMoves({ ...moves, ...Object.fromEntries(moved.map(i => [i.id, box])) });
    setSelected([]);
    toast.success(`${num(moved.length)} → ${boxes.find(b => b.id === box)?.label}`, {
      id, action: { label: c.undo, onClick: () => setMoves(moves) },
    });
  }

  const detail = lines.filter(l => l.contents.length).map(l => `${l.label}: ${grams(l.weight)}`).join(" · ");
  return <Sheet {...props} empty={!items.length || !boxes.length} detail={<span>{num(items.length)} · {grams(items.reduce((sum, i) => sum + i.grams, 0))}</span>}>
    {selected.length > 0 && <Line>
      <span>{t.selected}: {num(selected.length)}</span>
      <div className="w-36"><Select aria-label={t.move} value="" placeholder={t.move} options={options} onValueChange={box => move(selected, box)} /></div>
    </Line>}
    {lines.map(box => <section key={box.id} aria-label={box.label}
      onDragOver={e => { if (drag) { e.preventDefault(); setTarget(box.id); } }}
      onDrop={e => { e.preventDefault(); if (drag) move(selected.includes(drag) ? selected : [drag], box.id); setTarget(undefined); setDrag(undefined); }}
      className={cn("px-4 py-3", target === box.id && "inset-ring inset-ring-brand")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-medium">{box.label}</h4>
        <span aria-live="polite" className={box.left < 0 ? "text-destructive" : "text-ink-secondary"}>
          {box.left < 0 && `${c.over} ${grams(-box.left)} · `}{num(box.weight)} / {grams(box.limit)}
        </span>
      </div>
      <div className="mt-2 mb-1 h-1.5 overflow-hidden rounded-full bg-fill">
        <div className={cn("h-full rounded-full", box.left < 0 ? "bg-destructive" : "bg-brand")} style={{ width: `${Math.min(100, 100 * box.weight / Math.max(1, box.limit))}%` }} />
      </div>
      {!box.contents.length && <p className="py-4 text-center text-ink-secondary">{t.empty}</p>}
      {box.contents.map(i => <div key={i.id} draggable onDragStart={e => { e.dataTransfer.setData("text/plain", i.id); setDrag(i.id); }}
        onDragEnd={() => { setDrag(undefined); setTarget(undefined); }}
        className="flex cursor-grab flex-wrap items-center gap-2 rounded-xl py-1 hover:bg-fill-hover">
        <Checkbox className="min-h-11 min-w-28 flex-1 items-center!" checked={selected.includes(i.id)}
          label={<span className="text-body">{i.label}</span>} description={<span className="text-xs">{grams(i.grams)}</span>}
          onCheckedChange={on => setSelected(on ? [...selected, i.id] : selected.filter(k => k !== i.id))} />
        <div className="w-28"><Select size="sm" aria-label={`${i.label} · ${t.box}`} options={options} value={box.id} onValueChange={to => move([i.id], to)} /></div>
      </div>)}
    </section>)}
    <Line className="justify-end"><Submit act={t.act} detail={detail} disabled={!valid}
      onConfirm={() => onSeal(Object.fromEntries(packed.map(i => [i.id, i.box])))} /></Line>
  </Sheet>;
}
