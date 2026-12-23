import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Reorder, useDragControls } from "motion/react";

import { ArrowDown, ArrowUp, Columns, EyeOn, EyeSlash, GripDots, SelectChevrons, SortArrows, Tick } from "@/house/icons";
import { words } from "@/house/locale";
import { FloatingPanel } from "@/house/menu/floating-panel";
import { useEscape } from "@/house/menu/use-escape";
import { cn } from "@/lib/utils";
import type { DataTableSort } from "@/house/controls/data-table";

export interface MenuColumn {
  id: string;
  header: string;
  sortable: boolean;
}

const NONE = "none";

function Row({ column, hidden, out, onToggle, onMove }: { column: MenuColumn; hidden: boolean; out: boolean; onToggle: () => void; onMove: (by: -1 | 1) => void }) {
  const off = hidden || out;
  const controls = useDragControls();
  const key = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    onMove(event.key === "ArrowUp" ? -1 : 1);
  };
  return (
    <Reorder.Item
      as="li"
      value={column.id}
      dragListener={false}
      dragControls={controls}
      whileDrag={{ scale: 1.02 }}
      style={{ position: "relative" }}
      className="menu-row bg-(--menu-bg) data-[dragging=true]:shadow-(--shadow-table-bar)"
    >
      <button
        type="button"
        aria-label={words.table.moveColumn(column.header)}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          controls.start(event);
        }}
        onKeyDown={key}
        className="-ml-1.5 grid size-5 shrink-0 cursor-grab touch-none place-items-center rounded-sm outline-none focus-visible:shadow-(--shadow-focus) active:cursor-grabbing"
      >
        <GripDots aria-hidden className="menu-icon" />
      </button>
      {/* A column with no room is dimmed; the menu says once, under its label, how many there are. */}
      <span className={cn("min-w-0 flex-1 truncate", off && "text-ink-secondary", out && !hidden && "text-ink-tertiary")}>{column.header}</span>
      <button
        type="button"
        aria-label={!off ? words.table.hideColumn(column.header) : out && !hidden ? words.table.showColumnOut(column.header) : words.table.showColumn(column.header)}
        aria-pressed={!off}
        onClick={onToggle}
        className="-mr-1 grid size-5 shrink-0 place-items-center rounded-sm outline-none focus-visible:shadow-(--shadow-focus)"
      >
        {off ? <EyeSlash aria-hidden data-off className="menu-icon" /> : <EyeOn aria-hidden className="menu-icon" />}
      </button>
    </Reorder.Item>
  );
}

/**
 * The columns button at the right end of the bar. It opens "Sort by" (the
 * field and the direction, in step with clicking a header) and "Columns":
 * every column after the first with a handle to drag it to another place
 * (or the arrow keys on the handle) and an eye to hide or show it. The first
 * column, the record's name, stays first and visible, so it is not listed. A
 * column that stepped out because the table is narrow says so ("No room"): its
 * eye brings it back, and the table then moves sideways if it must.
 */
export function ColumnsMenu({
  columns,
  hidden,
  out = [],
  onOrder,
  onToggle,
  onReset,
  dirty,
  sort,
  onSortChange,
}: {
  /** In the order the table shows them, the first one included. */
  columns: MenuColumn[];
  hidden: string[];
  /** The columns that stepped out for lack of room at this width (`useColumnFit`). */
  out?: string[];
  /** The new order of the columns after the first. */
  onOrder: (ids: string[]) => void;
  onToggle: (id: string) => void;
  onReset: () => void;
  /** Whether the person changed anything: shows "Reset". */
  dirty: boolean;
  sort: DataTableSort;
  onSortChange: (sort: DataTableSort) => void;
}) {
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const [, ...rest] = columns;
  const sortable = columns.filter((column) => column.sortable);
  const ids = rest.map((column) => column.id);
  const sortedBy = sortable.find((column) => column.id === sort?.id);
  // The columns that stepped out and the person did not hide: said once, as a count.
  const outShown = rest.filter((column) => out.includes(column.id) && !hidden.includes(column.id)).length;

  const close = () => {
    setOpen(false);
    setPicking(false);
  };
  useEscape(open, () => {
    close();
    button.current?.focus();
  });
  const move = (id: string, by: -1 | 1) => {
    const from = ids.indexOf(id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= ids.length) return;
    const next = [...ids];
    next.splice(to, 0, next.splice(from, 1)[0]);
    onOrder(next);
  };
  const pick = (id: string) => {
    onSortChange(id === NONE ? null : { id, dir: sort?.id === id ? sort.dir : "asc" });
    setPicking(false);
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={words.table.columnsAndOrder}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => (open ? close() : setOpen(true))}
        className="table-bar-button"
      >
        <Columns aria-hidden />
      </button>
      <FloatingPanel anchor={button} align="end" open={open} width={280} compact onOutside={close} id={panelId} label={words.table.columnsAndOrder}>
        {sortable.length ? (
          <div className="flex flex-col">
            <div className="menu-row">
              <SortArrows aria-hidden className="menu-icon -ml-0.5" />
              <span className="min-w-0 flex-1 truncate">{words.table.sortBy}</span>
              {sort ? (
                <button
                  type="button"
                  aria-label={sort.dir === "desc" ? words.table.descending : words.table.ascending}
                  onClick={() => onSortChange({ id: sort.id, dir: sort.dir === "asc" ? "desc" : "asc" })}
                  className="grid size-5 shrink-0 place-items-center rounded-sm outline-none focus-visible:shadow-(--shadow-focus)"
                >
                  {sort.dir === "desc" ? <ArrowDown aria-hidden className="menu-icon" /> : <ArrowUp aria-hidden className="menu-icon" />}
                </button>
              ) : null}
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={picking}
                onClick={() => setPicking((on) => !on)}
                className="-mr-1 inline-flex h-6 min-w-0 shrink-0 cursor-pointer items-center gap-0.5 rounded-md pl-1 text-table font-normal text-ink outline-none focus-visible:shadow-(--shadow-focus)"
              >
                <span className="max-w-32 truncate">{sortedBy?.header ?? words.table.unsorted}</span>
                <SelectChevrons aria-hidden className="menu-icon" />
              </button>
            </div>
            {picking ? (
              <div role="listbox" aria-label={words.table.sortBy} className="max-h-56 overflow-y-auto pb-1">
                {[{ id: NONE, header: words.table.unsorted }, ...sortable].map((column) => {
                  const on = (sort?.id ?? NONE) === column.id;
                  return (
                    <button key={column.id} type="button" role="option" aria-selected={on} data-current={on || undefined} onClick={() => pick(column.id)} className="menu-row pl-7.5!">
                      <span className="min-w-0 flex-1 truncate">{column.header}</span>
                      <Tick aria-hidden className={cn("menu-icon", !on && "opacity-0")} />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}
        {sortable.length ? <div role="separator" className="menu-rule" /> : null}
        <p className="menu-label">{words.table.columns}</p>
        {outShown ? <p className="menu-label -mt-1 pt-0! font-normal!">{words.table.noRoomCount(outShown)}</p> : null}
        <div className="max-h-[min(24rem,50dvh)] overflow-y-auto">
          <Reorder.Group as="ul" axis="y" values={ids} onReorder={onOrder} className="flex flex-col">
            {rest.map((column) => (
              <Row
                key={column.id}
                column={column}
                hidden={hidden.includes(column.id)}
                out={out.includes(column.id)}
                onToggle={() => onToggle(column.id)}
                onMove={(by) => move(column.id, by)}
              />
            ))}
          </Reorder.Group>
        </div>
        {dirty ? (
          <>
            <div role="separator" className="menu-rule" />
            <button type="button" onClick={onReset} className="menu-row text-ink-secondary!">
              {words.table.reset}
            </button>
          </>
        ) : null}
      </FloatingPanel>
    </>
  );
}
