import { Fragment, useMemo, useState, type ReactNode } from "react";

import { num } from "@/house/format";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "@/house/icons";
import { SideScroll } from "@/house/layout/side-scroll";
import { pageState } from "@/house/list/table-selection";
import { SideThumb } from "@/house/list/side-thumb";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/stacks/ui/checkbox";
import "@/styles/data-table.css";

import { nextSort, pageLinks, setRowsChecked, tablePage, type DataTableSort } from "./data-table-model";

export type { DataTableSort };

export interface DataTableColumn<T> {
  id: string;
  header: string;
  width?: number;
  numeric?: boolean;
  className?: string;
  cell?: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
}

interface TableProps<T> {
  label?: string;
  itemLabel?: string;
  rows: T[];
  getRowId: (row: T) => string;
  columns: DataTableColumn<T>[];
  /** A live column layout preview can supply a drag handle for an unsorted heading. */
  renderHeading?: (id:string, label:string)=>ReactNode;
  /** Detail directly under a row, spanning the columns currently visible. */
  rowDetail?: (row:T)=>ReactNode;
  variant?: "flat";
  density?: "compact" | "default";
  toolbar?: ReactNode;
  rowActions?: (row: T) => ReactNode;
  empty?: ReactNode;
  /** Every column keeps at least its `width` and the frame moves sideways, with a bar under the last row. */
  sideways?: boolean;
  /** The same bar while the docked copilot covers the end of the table (`TablePanel`'s list screens). */
  coveredBar?: boolean;
  className?: string;
  pageSize?: number;
  defaultSort?: DataTableSort;
  sort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (selected: string[]) => void;
}

const say = words.tableControl;

function RowCheck({ label, checked, onChange, disabled }: {
  label: string;
  checked: boolean | "mixed";
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  // TablePanel uses the explicit role for shift-click and the checked attribute for highlighting.
  return (
    <Checkbox
      className="data-table-check"
      size="sm"
      role="checkbox"
      aria-label={label}
      aria-checked={checked}
      checked={checked}
      disabled={disabled}
      onCheckedChange={onChange}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
    />
  );
}

function PageButtons({ current, pages, go }: { current: number; pages: number; go: (page: number) => void }) {
  return (
    <nav aria-label={say.pagination} className="data-table-pages ml-auto flex items-center gap-1">
      <button type="button" aria-label={words.table.previous} aria-disabled={current === 1} onClick={() => current > 1 && go(current - 1)}>
        <ChevronLeft aria-hidden />
      </button>
      {pageLinks(current, pages).map((n, index) =>
        n === null ? (
          <span key={`gap-${index}`} aria-hidden className="grid size-8 place-items-center leading-normal font-medium text-ink-tertiary">…</span>
        ) : (
          <button
            type="button"
            key={n}
            aria-label={say.page(num(n))}
            aria-current={n === current ? "page" : undefined}
            className="min-w-8 px-1.5 font-medium text-ink-secondary tabular-nums"
            onClick={() => go(n)}
          >
            {num(n)}
          </button>
        ),
      )}
      <button type="button" aria-label={words.table.next} aria-disabled={current === pages} onClick={() => current < pages && go(current + 1)}>
        <ChevronRight aria-hidden />
      </button>
    </nav>
  );
}

/** A standalone table or the scrolling surface of TablePanel, which supplies a page at a time. */
export function DataTable<T>({
  label, rows, getRowId, columns, className, variant, density, toolbar, rowActions, empty, sideways, coveredBar,
  itemLabel = words.table.rows, pageSize = 10, defaultSort = null, sort: suppliedSort, onSortChange,
  selectable, selected: suppliedSelection, onSelectedChange, rowDetail, renderHeading,
}: TableProps<T>) {
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState(defaultSort);
  const sort = suppliedSort === undefined ? order : suppliedSort;
  const sortBy = columns.find((column) => column.id === sort?.id)?.sortValue;
  const { current, pages, start, visible } = useMemo(
    () => tablePage(rows, sort, sortBy, page, pageSize),
    [rows, sort, sortBy, page, pageSize],
  );
  const reorder = (id: string) => {
    const next = nextSort(sort, id);
    setPage(1);
    if (suppliedSort === undefined) setOrder(next);
    onSortChange?.(next);
  };

  const [picked, setPicked] = useState<string[]>([]);
  const selection = suppliedSelection ?? picked;
  const ids = visible.map(getRowId);
  const select = (next: string[]) => {
    if (!suppliedSelection) setPicked(next);
    onSelectedChange?.(next);
  };
  const change = (affected: string[], checked: boolean) => select(setRowsChecked(selection, affected, checked));
  const span = columns.length + Number(!!selectable) + Number(!!rowActions);
  const remaining = pages > 1 ? Math.floor(pageSize) - visible.length : 0;
  const count = num(rows.length);
  const summary = pages > 1 ? say.showing(words.table.range(num(start + 1), num(start + visible.length), count)) : count;
  const band = "flex min-h-14 flex-wrap items-center gap-2 px-4 py-3";
  const head = cn("border-b border-hairline px-4 text-xs font-medium whitespace-nowrap text-ink-secondary", density === "compact" ? "h-9" : "h-10");
  const body = cn("border-b border-hairline px-4", density === "compact" ? "h-10" : "h-12");
  const checkWidth = "w-12 pr-0";
  return (
    <div className={cn("data-table w-full min-w-0 text-body text-ink", variant !== "flat" && "data-table-card overflow-hidden rounded-2xl bg-card", className)}>
      {toolbar && <div className={band}>{toolbar}</div>}
      <SideScroll
        data-sideways={sideways || undefined}
        className="relative"
        onKeyDown={(event) => {
          // TablePanel leaves Escape to inputs. In a selection box it clears the whole selection.
          if (event.key === "Escape" && !event.defaultPrevented && selection.length && (event.target as Element).closest(".house-table .data-table-check")) {
            event.preventDefault();
            select([]);
          }
        }}
      >
        <table aria-label={label} className="w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr className={variant !== "flat" ? "bg-surface-sunken" : undefined}>
              {selectable && (
                <th scope="col" className={cn(head, checkWidth)}>
                  <RowCheck label={say.selectPage} checked={pageState(ids, selection)} disabled={!ids.length} onChange={(value) => change(ids, value)} />
                </th>
              )}
              {columns.map(({ id, header, width, numeric, sortValue, className }) => {
                const direction = sort?.id === id ? sort.dir : undefined;
                const Glyph = direction === "asc" ? ArrowUp : direction === "desc" ? ArrowDown : ChevronsUpDown;
                return (
                  <th
                    key={id}
                    scope="col"
                    style={{ width, minWidth: sideways ? width : undefined }}
                    className={cn(head, numeric && "text-right", className)}
                    aria-sort={direction && (direction === "asc" ? "ascending" : "descending")}
                  >
                    {sortValue ? (
                      <button
                        type="button"
                        className={cn("data-table-sort -mx-1 inline-flex items-center gap-1 px-1 py-0.5 hover:text-ink", numeric && "flex-row-reverse", direction && "text-ink")}
                        onClick={() => reorder(id)}
                      >
                        {header}
                        <Glyph aria-hidden className="size-4" strokeWidth={1.125} />
                      </button>
                    ) : renderHeading ? renderHeading(id,header) : header}
                  </th>
                );
              })}
              {rowActions && <th scope="col" className={cn(head, "w-14")}><span className="sr-only">{words.table.actionsMenu}</span></th>}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, index) => {
              const id = ids[index];
              const checked = selectable && selection.includes(id);
              const values = row as Record<string, unknown>;
              const detail = rowDetail?.(row);
              return (
                <Fragment key={id}>
                <tr data-picked={checked || undefined}>
                  {selectable && (
                    <td className={cn(body, checkWidth)}>
                      <RowCheck label={say.selectRow(String(values[columns[0]?.id] ?? id))} checked={!!checked} onChange={(value) => change([id], value)} />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(body, column.numeric ? "text-right text-sm font-medium tabular-nums" : "text-body", "leading-normal", column.className)}
                    >
                      {column.cell ? column.cell(row) : String(values[column.id] ?? "")}
                    </td>
                  ))}
                  {rowActions && <td className={cn(body, "text-right")}>{rowActions(row)}</td>}
                </tr>
                {detail && <tr><td colSpan={span}>{detail}</td></tr>}
                </Fragment>
              );
            })}
            {!visible.length && (
              <tr>
                <td colSpan={span} className="border-b border-hairline px-4 py-12 text-center">
                  {empty ?? <p className="text-sm leading-normal text-ink-secondary">{say.empty}</p>}
                </td>
              </tr>
            )}
            {remaining > 0 && (
              <tr aria-hidden>
                <td colSpan={span} style={{ height: `${remaining * (density === "compact" ? 2.5 : 3)}rem` }} />
              </tr>
            )}
          </tbody>
        </table>
        {sideways || coveredBar ? <SideThumb /> : null}
      </SideScroll>
      <div className={band}>
        <p className="text-ink-secondary" aria-live="polite">{`${summary} ${itemLabel}`}</p>
        {pages > 1 && <PageButtons current={current} pages={pages} go={setPage} />}
      </div>
    </div>
  );
}
