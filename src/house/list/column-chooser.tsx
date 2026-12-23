import { RecordLink } from "@/lib/record-link";
import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { useLayoutEffect, useRef, useState } from "react";
import { DataTable, type DataTableColumn, type DataTableSort } from "@/house/controls/data-table";
import { save } from "@/house/confirm/save";
import { Distribution } from "@/house/access/start-layout";
import { num } from "@/house/format";
import { GripDots, UndoArrow } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { ColumnsMenu } from "./columns-menu";
import { moveColumn } from "./portfolio";
import { shownRows } from "./table-filter";

export interface ColumnLayout {
  order: string[];
  hidden: string[];
}
export interface ColumnChooserProps<T> {
  /** Link the fixed first cell to its record. */
  rowHref?: (row: T) => string;
  /** The page supplies the title and surrounding surface. */
  page?: boolean;
  /** Restore the preview order from the address. */
  filters?: { sort: DataTableSort };
  /** Store a new preview order in the address. */
  onFiltersChange?: (next: { sort: DataTableSort }) => void;
  title: string;
  rows: T[];
  getRowId: (row: T) => string;
  columns: (DataTableColumn<T> & { width: number; detail: string })[];
  value: ColumnLayout;
  onSave: (value: ColumnLayout) => void | Promise<void>;
}
export function ColumnChooser<T>({ page, rowHref, filters, onFiltersChange, title, rows, getRowId, columns, value, onSave }: ColumnChooserProps<T>) {
  const t = words.work.planning.portfolio;
  const [draft, set] = useState<ColumnLayout>();
  const [width, measure] = useState(0);
  const [busy, lock] = useState(false);
  const [ownSort, orderBy] = useState<DataTableSort>(null);
  const sort = filters ? filters.sort : ownSort;
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => measure(Math.round(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const first = columns[0]?.id;
  const { order, hidden } = draft ?? value;
  const ids = [...new Set([first, ...order, ...columns.map((c) => c.id)])].filter((id) => columns.some((c) => c.id === id));
  const arranged = ids.map((id) => columns.find((c) => c.id === id)!);
  const shown = arranged.filter((c) => c.id === first || !hidden.includes(c.id));
  const used = shown.reduce((n, c) => n + c.width, 0);
  const dirty = !!draft && JSON.stringify(draft) !== JSON.stringify(value);
  function toggle(id: string) {
    if (id !== first) set({ order: ids, hidden: hidden.includes(id) ? hidden.filter((x) => x !== id) : [...hidden, id] });
  }
  function move(id: string, target: string) {
    set({ order: moveColumn(ids, id, target), hidden });
  }
  return (
    <div ref={root} className={page ? "grid min-w-0 grid-cols-1 gap-4 text-body" : "grid min-w-0 grid-cols-1 gap-4 rounded-(--r-card) bg-card p-5 text-body shadow-(--shadow-surface)"}>
      <div className="flex flex-wrap items-center gap-2">
        {page ? <p className="mr-auto text-ink-secondary">{t.drag}</p> : <BlockHeader className="mr-auto" title={title} line={t.drag} />}
        <ColumnsMenu
          columns={arranged.map((c) => ({ id: c.id, header: c.header, sortable: !!c.sortValue }))}
          hidden={hidden}
          dirty={dirty}
          onReset={() => set(undefined)}
          onToggle={toggle}
          onOrder={(rest) => set({ order: [first, ...rest], hidden })}
          sort={sort}
          onSortChange={onFiltersChange ? (sort) => onFiltersChange({ sort }) : orderBy}
        />
        <GlyphButton label={t.reset} disabled={!dirty || busy} onClick={() => set(undefined)}>
          <UndoArrow />
        </GlyphButton>
        <Button
          disabled={!dirty || busy}
          onClick={async () => {
            lock(true);
            if (
              await save({
                send: async () => {
                  await onSave({ order: ids, hidden });
                  return true;
                },
                undo: async () => onSave(value),
                done: words.work.access.common.saved,
              })
            )
              set(undefined);
            lock(false);
          }}
        >
          {t.save}
        </Button>
      </div>
      <DataTable<T>
        label={title}
        variant="flat"
        rows={shownRows(rows, { sort, sortBy: columns.find((c) => c.id === sort?.id)?.sortValue })}
        getRowId={getRowId}
        sideways
        density="compact"
        columns={shown.map((c) => ({
          ...c,
          sortValue: undefined,
          cell: rowHref && c.id === first ? (row) => (
            <RecordLink className="hover:underline" to={rowHref(row)}>
              {c.cell ? c.cell(row) : String((row as Record<string, unknown>)[c.id] ?? getRowId(row))}
            </RecordLink>
          ) : c.cell,
          className: `${c.className ?? ""} ${c.id === first ? "text-sm font-medium text-ink" : "text-body text-ink-secondary"}`,
        }))}
        renderHeading={(id, label) =>
          id === first ? (
            label
          ) : (
            <span
              className="inline-flex cursor-grab items-center gap-1"
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(e.dataTransfer.getData("text/plain"), id);
              }}
            >
              <GlyphButton
                variant="ghost"
                size="sm"
                label={`${label} · ${t.drag}`}
                className="cursor-grab max-sm:min-h-11"
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    e.preventDefault();
                    const target = shown[shown.findIndex((c) => c.id === id) + (e.key === "ArrowLeft" ? -1 : 1)];
                    if (target) move(id, target.id);
                  }
                }}
              >
                <GripDots />
              </GlyphButton>
              {label}
            </span>
          )
        }
      />
      <div className="grid gap-2">
        <Distribution values={shown.map((c) => c.width)} total={width} />
        <div className="flex flex-wrap justify-between gap-1 text-xs text-ink-secondary">
          {num(used)} / {num(width)} px · {used > width ? t.beyond : t.room} {num(Math.abs(width - used))} px
          <span>
            {t.columns} · {num(shown.length)} / {num(columns.length)}
          </span>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {columns.map((c) => (
          <div key={c.id} className="rounded-xl border border-hairline p-3">
            <Checkbox
              className="min-h-11"
              label={c.header}
              description={c.id === first ? t.fixed : c.detail}
              checked={c.id === first || !hidden.includes(c.id)}
              disabled={busy || c.id === first}
              onCheckedChange={() => toggle(c.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
