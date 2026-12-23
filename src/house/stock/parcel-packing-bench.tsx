import { Box } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { useId, useState } from "react";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/stacks/ui/checkbox";
import { StockMeter, Line, Sheet, Submit, type Commit, type StockProps } from "./fields";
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
  const packed = items.map((i) => ({ ...i, box: moves[i.id] ?? i.box }));
  const { lines, valid } = loads(boxes, packed);
  const grams = (value: number) => `${num(value)} ${t.weight}`;
  const options = boxes.map((b) => ({ value: b.id, label: b.label }));

  function move(ids: string[], box: string) {
    const moved = packed.filter((i) => ids.includes(i.id) && i.box !== box);
    if (!moved.length) return;
    setMoves({ ...moves, ...Object.fromEntries(moved.map((i) => [i.id, box])) });
    setSelected([]);
    toast.success(`${num(moved.length)} → ${boxes.find((b) => b.id === box)?.label}`, {
      id,
      action: { label: c.undo, onClick: () => setMoves(moves) },
    });
  }

  const detail = lines
    .filter((l) => l.contents.length)
    .map((l) => `${l.label}: ${grams(l.weight)}`)
    .join(" · ");
  return (
    <Sheet
      block
      mark={<Box aria-hidden />}
      {...props}
      empty={!items.length || !boxes.length}
      detail={
        <span>
          {num(items.length)} · {grams(items.reduce((sum, i) => sum + i.grams, 0))}
        </span>
      }
    >
      {selected.length > 0 && (
        <Line>
          <span>
            {t.selected}: {num(selected.length)}
          </span>
          <div className="w-36">
            <Select
              aria-label={t.move}
              value=""
              placeholder={t.move}
              options={options}
              onValueChange={(box) => move(selected, box)}
            />
          </div>
        </Line>
      )}
      <div className="grid gap-4 p-4 @2xl:grid-cols-2">
        {lines.map((box) => (
          <section
            key={box.id}
            aria-label={box.label}
            onDragOver={(e) => {
              if (drag) {
                e.preventDefault();
                setTarget(box.id);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (drag) move(selected.includes(drag) ? selected : [drag], box.id);
              setTarget(undefined);
              setDrag(undefined);
            }}
            className={cn(
              "min-w-0 space-y-2 rounded-xl bg-surface-sunken p-4",
              box.left < 0 && "inset-ring inset-ring-ink-secondary",
              target === box.id && "inset-ring inset-ring-brand",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-heading font-medium">{box.label}</h4>
              <span aria-live="polite" className="flex flex-wrap items-center gap-2 text-body text-ink-secondary">
                {box.left < 0 && (
                  <StatusBadge tone="warning">
                    {c.over} {grams(-box.left)}
                  </StatusBadge>
                )}
                {num(box.weight)} / {grams(box.limit)}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-xs text-ink-secondary">
              <span>
                {box.dimensions} · {num(box.contents.length)} {words.work.stock.checkout.item}
              </span>
              <span>
                {t.free} · {grams(Math.max(box.left, 0))}
              </span>
            </div>
            <StockMeter used={box.weight} total={box.limit} />{" "}
            {!box.contents.length && (
              <p className="grid min-h-48 place-items-center rounded-xl border border-dashed border-hairline px-3 text-center text-ink-secondary">
                {t.empty}
              </p>
            )}
            {box.contents.map((i) => (
              <div
                key={i.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", i.id);
                  setDrag(i.id);
                }}
                onDragEnd={() => {
                  setDrag(undefined);
                  setTarget(undefined);
                }}
                className="flex cursor-grab flex-wrap items-center gap-2 rounded-xl bg-card px-3 py-2 hover:bg-fill-hover"
              >
                <Checkbox
                  className="min-h-11 min-w-28 flex-1 items-center!"
                  checked={selected.includes(i.id)}
                  label={<span className="text-sm font-medium text-ink">{i.label}</span>}
                  description={
                    <span className="text-xs">
                      {i.id} · {grams(i.grams)}
                    </span>
                  }
                  onCheckedChange={(on) => setSelected(on ? [...selected, i.id] : selected.filter((k) => k !== i.id))}
                />
                <div className="w-28">
                  <Select
                    size="sm"
                    aria-label={`${i.label} · ${t.box}`}
                    options={options}
                    value={box.id}
                    onValueChange={(to) => move([i.id], to)}
                  />
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
      <Line>
        <span role="status">
          {lines
            .filter((b) => b.left < 0)
            .map((b) => `${b.label} · ${c.over} ${grams(-b.left)}`)
            .join(" · ") || detail}
        </span>
        <Submit
          act={t.act}
          detail={detail}
          disabled={!valid}
          onConfirm={() => onSeal(Object.fromEntries(packed.map((i) => [i.id, i.box])))}
        />
      </Line>
    </Sheet>
  );
}
