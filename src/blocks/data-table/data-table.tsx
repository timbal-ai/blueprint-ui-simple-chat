import { useMemo, useState, type MouseEvent, type ReactNode } from "react";

import { BlockStates } from "@/blocks/block-states";
import type { BlockStateProps } from "@/blocks/state";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Checkbox } from "@/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/ui/dropdown-menu";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, MoreHorizontal } from "@/ui/icons";
import { Skeleton } from "@/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";

export interface DataTableColumn<Row> {
  id: string;
  /** The head label. Sentence case, one or two words. */
  header: string;
  /** What the cell shows for a row. */
  cell: (row: Row) => ReactNode;
  /** The value sorting compares. Give it to make the column sortable. */
  sortValue?: (row: Row) => string | number | Date | null | undefined;
  /** Right-aligned tabular figures: amounts, counts, durations. */
  numeric?: boolean;
  /** Drop the column below this breakpoint, so a narrow screen keeps the ones that matter. */
  hideBelow?: "sm" | "md" | "lg";
  /** Classes for the column's cells, e.g. a width (`w-40`). */
  className?: string;
}

export interface DataTableSort {
  columnId: string;
  direction: "asc" | "desc";
}

export interface DataTableProps<Row> extends BlockStateProps {
  /** Accessible name of the table: what the rows are ("Invoices"). */
  label: string;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowId: (row: Row) => string;
  /** Makes a row open its record: a click on the row, or Enter on its first cell. */
  onRowOpen?: (row: Row) => void;
  /** The row whose record is open beside the table. It stays tinted. */
  activeId?: string | null;
  /** Ids of the ticked rows. Pass it with `onSelectionChange` to get the checkbox column. */
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Actions on the ticked rows. They replace the toolbar while anything is ticked. */
  bulkActions?: ReactNode;
  /** `DropdownMenuItem`s for one row's "more" menu, at the end of the row. */
  rowActions?: (row: Row) => ReactNode;
  /** A row inside the frame above the head, usually a `FilterBar`. */
  toolbar?: ReactNode;
  /** The sort the table opens with. Sorting is then the table's own. */
  defaultSort?: DataTableSort;
  /** Rows per page. Leave it out to show every row. */
  pageSize?: number;
  /** `compact` is 40px rows for scanning hundreds; `comfortable` (48px) is the default. */
  density?: "comfortable" | "compact";
}

const HIDE = { sm: "max-sm:hidden", md: "max-md:hidden", lg: "max-lg:hidden" } as const;

function compare(a: unknown, b: unknown) {
  if (a === null || a === undefined) return b === null || b === undefined ? 0 : 1;
  if (b === null || b === undefined) return -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

/**
 * Scan many records, sort them, tick some, open one. One frame holds the
 * toolbar, the head, the rows and the pager; it scrolls sideways inside
 * itself on a narrow screen. Sorting, paging and selection are the table's
 * own over `rows`: the page filters and passes what is left.
 *
 * @avoid A handful of things to act on one by one: that is `ActionList`.
 *   Label and value pairs of a single record: that is `DetailList`.
 * @example
 * <DataTable
 *   label="Invoices"
 *   rows={invoices.data ?? []}
 *   getRowId={(invoice) => invoice.id}
 *   loading={invoices.isLoading}
 *   error={invoices.blockError}
 *   empty={{ title: "No invoices yet" }}
 *   columns={[
 *     { id: "number", header: "Number", cell: (invoice) => invoice.number, sortValue: (invoice) => invoice.number },
 *     { id: "amount", header: "Amount", numeric: true, cell: (invoice) => formatUsd(invoice.amount), sortValue: (invoice) => invoice.amount },
 *   ]}
 *   onRowOpen={(invoice) => setOpenId(invoice.id)}
 *   pageSize={25}
 * />
 */
export function DataTable<Row>({
  label,
  columns,
  rows,
  getRowId,
  onRowOpen,
  activeId,
  selectedIds,
  onSelectionChange,
  bulkActions,
  rowActions,
  toolbar,
  defaultSort,
  pageSize,
  density = "comfortable",
  loading,
  error,
  empty,
}: DataTableProps<Row>) {
  const [sort, setSort] = useState<DataTableSort | null>(defaultSort ?? null);
  const [page, setPage] = useState(0);
  const [anchorId, setAnchorId] = useState<string | null>(null);

  const sorted = useMemo(() => {
    const column = sort ? columns.find((candidate) => candidate.id === sort.columnId) : undefined;
    const sortValue = column?.sortValue;
    if (!sort || !sortValue) return rows;
    const sign = sort.direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => sign * compare(sortValue(a), sortValue(b)));
  }, [rows, columns, sort]);

  const pageCount = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  const current = Math.min(page, pageCount - 1);
  const visible = pageSize ? sorted.slice(current * pageSize, (current + 1) * pageSize) : sorted;

  const selectable = Boolean(selectedIds && onSelectionChange);
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const visibleIds = visible.map(getRowId);
  const tickedVisible = visibleIds.filter((id) => selected.has(id)).length;
  const columnCount = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);
  const cellHeight = density === "compact" ? "h-10 py-1" : null;

  const cycleSort = (columnId: string) => {
    setPage(0);
    setSort((previous) =>
      previous?.columnId !== columnId
        ? { columnId, direction: "asc" }
        : previous.direction === "asc"
          ? { columnId, direction: "desc" }
          : null,
    );
  };

  const toggleRow = (id: string, range: boolean) => {
    if (!onSelectionChange) return;
    const next = new Set(selected);
    const from = range && anchorId ? visibleIds.indexOf(anchorId) : -1;
    const to = visibleIds.indexOf(id);
    if (from !== -1 && to !== -1) {
      for (const between of visibleIds.slice(Math.min(from, to), Math.max(from, to) + 1)) next.add(between);
    } else if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setAnchorId(id);
    onSelectionChange([...next]);
  };

  const toggleAll = () => {
    if (!onSelectionChange) return;
    const next = new Set(selected);
    for (const id of visibleIds) {
      if (tickedVisible === visibleIds.length) next.delete(id);
      else next.add(id);
    }
    onSelectionChange([...next]);
  };

  const openFromRow = (event: MouseEvent<HTMLTableRowElement>, row: Row) => {
    // The row is a shortcut for its first cell's button; its own controls keep their click.
    if ((event.target as HTMLElement).closest("button, a, input, label, [role='menuitem']")) return;
    onRowOpen?.(row);
  };

  const bar =
    selected.size > 0 ? (
      <div className="flex min-h-7 flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-ink tabular-nums">{selected.size} selected</span>
        {bulkActions}
        <Button variant="ghost" size="sm" className="ml-auto" onClick={() => onSelectionChange?.([])}>
          Clear
        </Button>
      </div>
    ) : (
      toolbar
    );

  const pager =
    pageSize && sorted.length > pageSize ? (
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-secondary tabular-nums">
          {current * pageSize + 1}–{Math.min((current + 1) * pageSize, sorted.length)} of {sorted.length}
        </p>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" iconOnly aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}>
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="sm" iconOnly aria-label="Next page" disabled={current >= pageCount - 1} onClick={() => setPage(current + 1)}>
            <ChevronRight />
          </Button>
        </div>
      </div>
    ) : undefined;

  const stateRow = (content: ReactNode) => (
    <TableRow>
      <TableCell colSpan={columnCount} className="h-auto p-0 whitespace-normal">
        {content}
      </TableCell>
    </TableRow>
  );

  return (
    <Table aria-label={label} toolbar={bar} footer={loading || error ? undefined : pager}>
      <TableHeader>
        <TableRow>
          {selectable ? (
            <TableHead className="w-10 pr-0">
              <Checkbox
                aria-label="Select all rows"
                disabled={visibleIds.length === 0}
                checked={tickedVisible === 0 ? false : tickedVisible === visibleIds.length ? true : "indeterminate"}
                onCheckedChange={toggleAll}
              />
            </TableHead>
          ) : null}
          {columns.map((column) => {
            const direction = sort?.columnId === column.id ? sort.direction : undefined;
            return (
              <TableHead
                key={column.id}
                aria-sort={direction === "asc" ? "ascending" : direction === "desc" ? "descending" : undefined}
                className={cn(column.numeric && "text-right", column.hideBelow && HIDE[column.hideBelow], column.className)}
              >
                {column.sortValue ? (
                  <button
                    type="button"
                    onClick={() => cycleSort(column.id)}
                    className={cn(
                      "group/sort -mx-1.5 inline-flex h-7 items-center gap-1 rounded-md px-1.5 outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:text-ink focus-visible:shadow-(--shadow-focus)",
                      column.numeric && "flex-row-reverse",
                      direction && "text-ink",
                    )}
                  >
                    {column.header}
                    {direction === "desc" ? (
                      <ArrowDown className="size-3" />
                    ) : (
                      <ArrowUp className={cn("size-3", !direction && "opacity-0 group-hover/sort:opacity-40 group-focus-visible/sort:opacity-40")} />
                    )}
                  </button>
                ) : (
                  column.header
                )}
              </TableHead>
            );
          })}
          {rowActions ? (
            <TableHead className="w-10">
              <span className="sr-only">Actions</span>
            </TableHead>
          ) : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {error || loading || visible.length === 0
          ? stateRow(
              <BlockStates
                loading={loading}
                error={error}
                empty={empty}
                isEmpty
                skeleton={
                  <div className="flex flex-col">
                    {Array.from({ length: Math.min(pageSize ?? 6, 6) }, (_, index) => (
                      <div key={index} className={cn("flex items-center gap-6 border-b border-hairline px-4 last:border-0", density === "compact" ? "h-10" : "h-12")}>
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-4 w-1/6" />
                        <Skeleton className="h-4 w-1/5 max-sm:hidden" />
                        <Skeleton className="ml-auto h-4 w-16" />
                      </div>
                    ))}
                  </div>
                }
              >
                {null}
              </BlockStates>,
            )
          : visible.map((row) => {
              const id = getRowId(row);
              const ticked = selected.has(id);
              return (
                <TableRow
                  key={id}
                  data-state={ticked || id === activeId ? "selected" : undefined}
                  onClick={onRowOpen ? (event) => openFromRow(event, row) : undefined}
                  className={cn(onRowOpen && "cursor-pointer hover:bg-fill-hover")}
                >
                  {selectable ? (
                    <TableCell className={cn("w-10 pr-0", cellHeight)}>
                      <Checkbox
                        aria-label="Select row"
                        checked={ticked}
                        onClick={(event) => {
                          event.preventDefault();
                          toggleRow(id, event.shiftKey);
                        }}
                      />
                    </TableCell>
                  ) : null}
                  {columns.map((column, index) => (
                    <TableCell
                      key={column.id}
                      className={cn(
                        index === 0 ? "font-medium text-ink" : "text-ink-secondary",
                        column.numeric && "text-right tabular-nums",
                        column.hideBelow && HIDE[column.hideBelow],
                        cellHeight,
                        column.className,
                      )}
                    >
                      {index === 0 && onRowOpen ? (
                        <button
                          type="button"
                          onClick={() => onRowOpen(row)}
                          className="-mx-1.5 max-w-full truncate rounded-md px-1.5 text-left outline-none focus-visible:shadow-(--shadow-focus)"
                        >
                          {column.cell(row)}
                        </button>
                      ) : (
                        column.cell(row)
                      )}
                    </TableCell>
                  ))}
                  {rowActions ? (
                    <TableCell className={cn("w-10 pl-0 text-right", cellHeight)}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" iconOnly aria-label="Row actions">
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">{rowActions(row)}</DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  ) : null}
                </TableRow>
              );
            })}
      </TableBody>
    </Table>
  );
}
