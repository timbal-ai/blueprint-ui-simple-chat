import { Children, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";

import { config } from "@/app/config";
import { ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { MetricStrip } from "@/house/figures/metric-strip";
import { ChartBar } from "@/house/icons";
import { SelectionBar } from "@/house/menu/selection-bar";
import { Panel } from "@/house/layout/panel";
import { Toolbar } from "@/house/layout/toolbar";
import { ColumnsMenu } from "@/house/list/columns-menu";
import { SearchFilterBar, type BarField } from "@/house/list/search-filter-bar";
import { arrange, isDefault, orderedIds, useColumnPrefs } from "@/house/list/table-columns";
export type { TableColumn } from "@/house/list/table-fit";
import { byPriority, fitSteps, FOLD_ACTIONS, isColumnStep, TIGHT, useColumnFit, type TableColumn } from "@/house/list/table-fit";
import { choicesOf, fold, offers, shownRows, type TableField, type TableFilter, type TableSpec, type TableView } from "@/house/list/table-filter";
import { TablePager } from "@/house/list/table-pager";
import { changedRow, keepPresent, toggleRow } from "@/house/list/table-selection";
import { words } from "@/house/locale";
import { RecordLink } from "@/lib/record-link";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { DataTable, type DataTableSort } from "@/house/controls/data-table";
import { Tooltip } from "@/stacks/ui/tooltip";

const slug = (text: string) =>
  fold(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// The band, rows and badge spacing live in `.house-table` in `styles/table.css`.
// DataTable puts its frame first and its own foot last (the pager replaces it).
const TABLE = "house-table max-w-none! flex min-h-0 flex-1 flex-col [&>div:last-child]:hidden";
// The list screens: the frame scrolls on the page's paper and the header stays.
const FILL = "house-table-fill [&>div:first-child]:min-h-0 [&>div:first-child]:flex-1 [&>div:first-child]:overflow-y-auto";

/** Keep the capsule centred even as it expands. A capped column or a longer
 * range moves the pager's right edge without necessarily resizing the sheet. */
function shareFoot(slot: HTMLDivElement | null) {
  const pager = slot?.firstElementChild;
  const sheet = slot?.closest<HTMLElement>('[data-slot="page-sheet"]');
  const pill = sheet?.querySelector<HTMLElement>(':scope > [data-slot="copilot-pill"]');
  if (!slot || !pager || !sheet || !pill || typeof ResizeObserver === "undefined") return;
  const observer = new ResizeObserver(() => {
    const { left, width } = sheet.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    // Reserve the same inset either side, including half a rem of breathing
    // room. CSS fits the field continuously as the rail or dock moves.
    const inset = pager.getBoundingClientRect().right - left + rem / 2;
    pill.style.setProperty("--pill-inset", `${inset}px`);
    pill.toggleAttribute("data-compact", width - 2 * inset < 16 * rem);
  });
  observer.observe(sheet);
  if (slot.parentElement) observer.observe(slot.parentElement);
  observer.observe(pager);
  return () => {
    observer.disconnect();
    pill.style.removeProperty("--pill-inset");
    pill.removeAttribute("data-compact");
  };
}

/** Optional context for the whole list, not a second count or another filter. */
export type TableSummary = { label: string } & (
  | { metrics: ComponentProps<typeof MetricStrip>["metrics"]; content?: never }
  | { content: ReactNode; metrics?: never }
);

/** Something to do to the chosen rows, on the bar that replaces the band while rows are chosen. */
export interface BulkAction<T> {
  id: string;
  /** The act, as its button says it: "Archive", "Send". */
  label: string;
  run: (rows: T[]) => void | Promise<void>;
  /**
   * An act that cannot be undone (paying, sending, deleting) asks first, in
   * the dialog: its question and what it acts on.
   */
  confirm?: (rows: T[]) => { title: string; description?: string; danger?: boolean };
}

/**
 * A list of records: one search-and-filter bar, its own raised field, over a
 * compact table. With no `title` it is the screen's list, as the reference draws
 * one: the bar and the table straight on the page's paper, no card and no
 * title (the screen's header says what it is), the table scrolling under its
 * held band with a floating pager on the sheet's float line. In `PageFill`, or
 * last in `PageBody`, it fills what the sheet has left. A `title` makes it a
 * secondary list in a card, under something else: a record's lines, a
 * report's table.
 *
 * A row is one line unless a cell wraps (`TitleCell`'s description): then it
 * grows, and the other cells stay centred beside it. The kinds of cell are in
 * `@/house/list/cells`.
 *
 * The bar replaces a search box and a row of dropdowns. A page describes what
 * the list can be narrowed by as data (`fields`: id, label, options built from
 * the rows, and how to read a row's value) and the panel draws the bar, keeps
 * the tokens and filters the rows: pass it ALL the rows. A date is a field too
 * (`kind: "date"`), never a "From" and a "To" beside the bar. `search.text` is what
 * a row is found by when someone types. `views` is the one primary split of a
 * list (states, mine / all), the small menu at the start of the bar, never a
 * row of tabs.
 *
 * The panel owns the state; give it up when the page keeps it in the address
 * (`useTableAddress`) or other screens link to it: `query`, `filters`,
 * `viewId`, `sort` and their `on…Change`. A page that steps through the rows
 * (previous, next) asks `shownRows` (`table-filter.ts`) for the rows the table
 * shows.
 *
 * The count and the pager live in the table's foot, nowhere else. At the right
 * end of the bar a button opens the columns: the sort, and each column's place
 * and visibility, kept per table (`id`) on this device.
 *
 * The table fits its frame, never the window: a cut line gives up width first,
 * then the columns step out by `priority` (`TableColumn`, `table-fit.ts`),
 * measured on the room the table really has (the page column, half a row).
 * Still short, the cells' inset tightens, the row acts leave
 * their column (with `selection`, the acts of the one row chosen join the bulk
 * bar), and last the columns marked 1, the rightmost first: a list of records
 * is not wide by nature and never moves sideways on its own. What steps out
 * stays in the columns menu as "No room"; bringing it back is the person's
 * choice, kept like the others, and only then may the table move sideways
 * inside its frame, with the fade at its edge.
 *
 * The docked copilot is not a narrower page: a table that runs the page's
 * width keeps its columns and its rows, gives up the blank between them, and
 * the panel covers what is left over under the fade (`held-width.ts`).
 *
 * `selection` gives each row a box. While rows are chosen the band is replaced
 * by a bar with their count and the acts; shift-click chooses a range, Escape
 * lets go. An act with `confirm` asks first, in a dialog.
 *
 * A short summary (a ranking of nine families, three kinds of order) leaves
 * `search`, `fields` and `views` out: it gets neither the bar nor the button,
 * unless a column stepped out, when the button sits at the right of the title.
 */
export function TablePanel<T>({
  id,
  overview,
  blockTitle,
  rowDetail,
  title,
  hint,
  aside,
  rows,
  total,
  columns: columnsProp,
  getRowId,
  search,
  summary,
  fields,
  filters: filtersProp,
  onFiltersChange,
  query,
  onQueryChange,
  views,
  viewId,
  defaultView,
  onViewChange,
  end,
  itemLabel = words.table.rows,
  itemOne = words.table.row,
  board,
  pageSize = 25,
  numberedPages,
  page: pageProp,
  onPageChange,
  defaultSort,
  sort: sortProp,
  onSortChange,
  rowActions,
  onOpen,
  rowHref,
  openId,
  waiting,
  selection,
  empty = words.table.nothing,
  sideways = false,
  className,
}: {
  /** Names this table's saved column choice. Defaults to the title, else the rows' noun; give it when two tables share one. */
  id?: string;
  /** Always-visible figures or controls above the rows, on a page or in a card. */
  overview?: ReactNode;
  blockTitle?: boolean;
  /** Optional inline breakdown, spanning only the columns that fit. */
  rowDetail?: (row:T)=>ReactNode;
  /** Only for a secondary list, which it puts in a titled card. The screen's list has none: the header names it. */
  title?: ReactNode;
  hint?: ReactNode;
  /** With a `title`, at its right: a total, a link. Never the count (it is in the foot) nor a filter. */
  aside?: ReactNode;
  /** All the rows, before the view, the search and the filters. */
  rows: T[];
  /** How many there are before the page's own pre-filter, when it has one: the foot then adds "· 499 in total". */
  total?: number;
  /** Each with its `priority` when the table is narrow (`TableColumn`): what matters most stays, the rest steps out to the columns menu. */
  columns: TableColumn<T>[];
  getRowId: (row: T) => string;
  /** What a row is found by when someone types in the bar, beside the words of its `fields`, which are always read. Leave it out for a list with nothing to search. */
  search?: { text: (row: T) => string };
  /** Figures or a short custom summary, closed until requested in the bar. */
  summary?: TableSummary;
  /** What the list can be narrowed by: every filter the screen has, dates included (`kind: "date"`). A field with fewer than two options is not offered. */
  fields?: TableField<T>[];
  /** Give both to keep the filters in the address or to set them from elsewhere; leave them out and the panel keeps them. */
  filters?: TableFilter[];
  onFiltersChange?: (filters: TableFilter[]) => void;
  /** Give both to keep the search in the address; leave them out and the panel keeps it. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /** The one primary split of the list, as the small menu at the start of the bar. The first with no `match` shows everything. */
  views?: TableView<T>[];
  /** Give with `onViewChange` to control the view; otherwise `defaultView`, else the first. */
  viewId?: string;
  defaultView?: string;
  onViewChange?: (id: string) => void;
  /** At the right of the bar: what acts on the whole list (a view switch, an export). */
  end?: ReactNode;
  /** The noun of the rows for the foot, in plural ("invoices") and, for a single row, in singular ("invoice"). */
  itemLabel?: string;
  itemOne?: string;
  /** Another view of the same rows under the same bar (a board), drawn instead of the table. */
  board?: (found: T[]) => ReactNode;
  pageSize?: number;
  /** Show nearby page numbers in the card footer when there is room. */
  numberedPages?: boolean;
  /** Give both to keep the page in the address (`useTableAddress` does), so a record opened from page 3 comes back to page 3. */
  page?: number;
  onPageChange?: (page: number) => void;
  defaultSort?: DataTableSort;
  /** Give both when the page needs the order too (stepping through records). */
  sort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  /** A row's own acts, at its end; nothing for a row with none. Short of room they join the bulk bar when that one row is chosen. */
  rowActions?: (row: T) => ReactNode;
  /**
   * Opening a row: the first cell becomes its button (`onOpen`, a record
   * beside the list) or its link (`rowHref`, a record's own page), stretched
   * over the row so the whole row opens it. `openId` marks the row open now.
   */
  onOpen?: (row: T) => void;
  rowHref?: (row: T) => string;
  openId?: string | null;
  /**
   * Whether a row waits for a person. Such a row is dark and its first cell semibold; the rest are grey, as the
   * reference draws an order that needs attention against one that is handled. Leave it out for a list where no row
   * waits more than another: every row is then plain.
   */
  waiting?: (row: T) => boolean;
  /** Rows with a box, and what can be done to the chosen ones. Give `selected` and `onSelectedChange` to keep the choice. */
  selection?: { floating?: boolean; actions: BulkAction<T>[]; selected?: string[]; onSelectedChange?: (ids: string[]) => void };
  /** What the card says with no rows at all. */
  empty?: ReactNode;
  /** Every column stays and the table moves sideways in its frame, with a bar at its end. For a list whose columns are all read, such as orders; otherwise leave the columns to step out. */
  sideways?: boolean;
  className?: string;
}) {
  const tableId = id ?? (typeof title === "string" ? slug(title) : slug(itemLabel));
  const label = typeof title === "string" ? title : itemLabel;
  // The screen's list hangs on the page; a titled one is a secondary list in its card.
  const fill = title === undefined;

  /* ── state: kept here unless the page gives it up ── */
  const [ownQuery, setOwnQuery] = useState("");
  const q = query ?? ownQuery;
  const setQ = onQueryChange ?? setOwnQuery;

  const [ownFilters, setOwnFilters] = useState<TableFilter[]>([]);
  const filters = filtersProp ?? ownFilters;
  const setFilters = useCallback(
    (next: TableFilter[]) => {
      if (filtersProp === undefined) setOwnFilters(next);
      onFiltersChange?.(next);
    },
    [filtersProp, onFiltersChange],
  );

  const everything = views?.find((view) => !view.match)?.id ?? views?.[0]?.id;
  const [ownView, setOwnView] = useState(defaultView ?? views?.[0]?.id);
  const view = viewId ?? ownView;
  const setView = useCallback(
    (next: string) => {
      if (viewId === undefined) setOwnView(next);
      onViewChange?.(next);
    },
    [viewId, onViewChange],
  );

  const [ownSort, setOwnSort] = useState<DataTableSort>(defaultSort ?? null);
  const sort = sortProp !== undefined ? sortProp : ownSort;
  const setSort = useCallback(
    (next: DataTableSort) => {
      if (sortProp === undefined) setOwnSort(next);
      onSortChange?.(next);
    },
    [sortProp, onSortChange],
  );

  const { prefs, setOrder, setShown, reset } = useColumnPrefs(tableId);
  const columns = useMemo(() => columnsProp.map(byPriority), [columnsProp]);
  // The columns as the person arranged them; which of them fit is decided once the rows are known (below).
  const arranged = useMemo(() => arrange(columns, prefs), [columns, prefs]);
  const foldable = Boolean(selection && rowActions);
  const steps = useMemo(() => (sideways ? [] : fitSteps(arranged, prefs.shown, { foldActions: foldable })), [arranged, prefs.shown, foldable, sideways]);

  /* ── the rows ── */
  const sortBy = columns.find((column) => column.id === sort?.id)?.sortValue;
  const spec = useMemo<TableSpec<T>>(() => ({ search, fields, filters, query: q, views, viewId: view, sort, sortBy }), [search, fields, filters, q, views, view, sort, sortBy]);
  const found = useMemo(() => shownRows(rows, spec), [rows, spec]);

  // A change of what is shown starts again on the first page.
  const key = JSON.stringify([q, filters, view, sort?.id, sort?.dir]);
  const [paged, setPaged] = useState({ key, page: 1 });
  const pages = Math.max(1, Math.ceil(found.length / pageSize));
  const page = Math.min(pageProp ?? (paged.key === key ? paged.page : 1), pages);
  const setPage = (next: number) => (onPageChange ? onPageChange(next) : setPaged({ key, page: next }));
  const pageRows = useMemo(() => found.slice((page - 1) * pageSize, page * pageSize), [found, page, pageSize]);

  /* ── the choice ── */
  const [ownSelected, setOwnSelected] = useState<string[]>([]);
  const foundIds = useMemo(() => found.map(getRowId), [found, getRowId]);
  const selected = keepPresent(selection?.selected ?? ownSelected, foundIds);
  const setSelected = useCallback(
    (next: string[]) => {
      if (selection?.selected === undefined) setOwnSelected(next);
      selection?.onSelectedChange?.(next);
    },
    [selection],
  );
  const anchor = useRef<string | null>(null);
  const shift = useRef(false);
  const onSelected = (next: string[]) => {
    const id = changedRow(selected, next);
    if (id === null) return setSelected(next);
    setSelected(toggleRow(pageRows.map(getRowId), selected, id, { anchor: anchor.current, range: shift.current }));
    anchor.current = id;
  };
  const chosen = useMemo(() => found.filter((row) => selected.includes(getRowId(row))), [found, selected, getRowId]);
  const [asking, setAsking] = useState<BulkAction<T> | null>(null);
  const run = async (action: BulkAction<T>) => {
    await action.run(chosen);
    setSelected([]);
  };

  useEffect(() => {
    if (!selected.length) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable], dialog, [role=dialog]")) return;
      setSelected([]);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected.length, setSelected]);

  /* ── the bar ── */
  const barFields = useMemo<BarField[]>(
    () =>
      (fields ?? [])
        .filter((field) => offers(rows, field) || filters.some((filter) => filter.field === field.id))
        .map((field) => ({ id: field.id, label: field.label, kind: field.kind, options: choicesOf(rows, { ...spec, filters, sort: null }, field) })),
    [fields, filters, rows, spec],
  );
  const hasBar = Boolean(search || barFields.length || views?.length);
  const showingBoard = Boolean(board && found.length);

  const order = useMemo(() => orderedIds(columns.map((column) => column.id), prefs), [columns, prefs]);
  const menuColumns = useMemo(
    () =>
      order.map((columnId) => {
        const column = columns.find((item) => item.id === columnId)!;
        return { id: column.id, header: column.header, sortable: Boolean(column.sortValue) };
      }),
    [order, columns],
  );

  const all = total ?? rows.length;
  const noun = found.length === 1 && itemOne ? itemOne : itemLabel;
  const narrowed = Boolean(q || filters.length || (views && view !== everything && views.find((item) => item.id === view)?.match));

  const clear = () => {
    setQ("");
    setFilters([]);
    if (everything && view !== everything) setView(everything);
  };

  /* ── the columns that fit: measured on the table's own frame, before it is painted (`table-fit.ts`) ── */
  const wrap = useRef<HTMLDivElement>(null);
  const frameOf = useCallback(() => wrap.current?.querySelector<HTMLElement>(":scope > div > div") ?? null, []);
  const taken = useColumnFit(frameOf, steps, pageRows.map(getRowId).join());
  const out = useMemo(() => taken.filter(isColumnStep), [taken]);
  const tight = taken.includes(TIGHT);
  const folded = taken.includes(FOLD_ACTIONS);
  // The acts' column is drawn only when a row on this page has one.
  const acting = rowActions && pageRows.some((row) => hasNode(rowActions(row))) ? rowActions : undefined;
  const shownColumns = useMemo(
    () =>
      // Each cell's content sits in one box: it lets a cut line give up width (`.house-table` in `styles/table.css`) and says whether its row waits.
      arranged
        .filter((column) => !out.includes(column.id))
        .map((column, index) => ({
          ...column,
          cell: (row: T) => {
            const content = column.cell ? column.cell(row) : String((row as Record<string, unknown>)[column.id] ?? "");
            // The first cell opens the row; its hit area is the whole row (`.table-row-open` in `styles/table.css`).
            const current = openId !== undefined && openId !== null && getRowId(row) === openId ? "true" : undefined;
            const opener =
              index !== 0 ? null : rowHref ? (
                <RecordLink to={rowHref(row)} data-row-open aria-current={current} className="table-row-open">
                  {content}
                </RecordLink>
              ) : onOpen ? (
                <button type="button" data-row-open aria-current={current} className="table-row-open" onClick={() => onOpen(row)}>
                  {content}
                </button>
              ) : null;
            return (
              <div data-cell data-row={waiting ? (waiting(row) ? "wait" : "done") : undefined}>
                {opener ?? content}
              </div>
            );
          },
        })),
    [arranged, out, waiting, openId, rowHref, onOpen, getRowId],
  );
  const showColumn = (columnId: string) => setShown(columnId, out.includes(columnId) || prefs.hidden.includes(columnId));
  const columnsMenu = (
    <ColumnsMenu
      columns={menuColumns}
      hidden={prefs.hidden}
      out={out}
      onOrder={setOrder}
      onToggle={showColumn}
      onReset={reset}
      dirty={!isDefault(prefs)}
      sort={sort}
      onSortChange={setSort}
    />
  );
  const summaryId = useId();
  const [expanded, setExpanded] = useState(false);
  const context = summary?.metrics
    ? summary.metrics.some(Boolean) && <MetricStrip label={summary.label} metrics={summary.metrics} />
    : summary?.content;
  const toggle = summary && Children.toArray(context).some(hasNode) ? (
    <Tooltip content={summary.label}>
      <button
        type="button"
        aria-label={summary.label}
        aria-expanded={expanded}
        aria-controls={expanded ? summaryId : undefined}
        className="table-bar-button"
        onClick={() => setExpanded((shown) => !shown)}
      >
        <ChartBar aria-hidden />
      </button>
    </Tooltip>
  ) : null;
  const summaryPanel = toggle && expanded ? (
    <div id={summaryId} className={cn("min-w-0 shrink-0", !fill && "pb-2")}>{context}</div>
  ) : null;
  // Without a search bar, keep optional actions reachable without inventing a search input.
  const columnsAction = !showingBoard && (hasBar || out.length > 0 || !isDefault(prefs)) ? columnsMenu : null;
  const barActions = toggle || columnsAction ? <>{toggle}{columnsAction}</> : null;

  /* ── fades at the edges of the scrolling frame ── */
  const [edge, setEdge] = useState({ top: false, bottom: false });
  const measure = useCallback(() => {
    const frame = wrap.current?.querySelector<HTMLElement>(":scope > div > div");
    if (!frame) return;
    const top = frame.scrollTop > 2;
    const bottom = frame.scrollTop < frame.scrollHeight - frame.clientHeight - 2;
    setEdge((previous) => (previous.top === top && previous.bottom === bottom ? previous : { top, bottom }));
  }, []);
  useEffect(() => {
    if (!fill) return;
    measure();
    const frame = wrap.current?.querySelector<HTMLElement>(":scope > div > div");
    if (!frame || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    if (frame.firstElementChild) observer.observe(frame.firstElementChild);
    return () => observer.disconnect();
  }, [fill, measure, pageRows, shownColumns]);

  // The bulk bar starts where the header's box ends, so the box stays where it was.
  const [barStart, setBarStart] = useState(0);
  useLayoutEffect(() => {
    if (!selected.length) return;
    const box = wrap.current?.querySelector<HTMLElement>("thead th");
    const frame = wrap.current;
    if (box && frame) setBarStart(box.getBoundingClientRect().right - frame.getBoundingClientRect().left);
  }, [selected.length]);

  const toolbar = hasBar ? (
    <Toolbar end={end} className={toggle ? "[&>.table-bar]:basis-64" : undefined}>
      <SearchFilterBar
        fields={barFields}
        filters={filters}
        onFiltersChange={setFilters}
        query={q}
        onQueryChange={setQ}
        views={views?.map((item) => ({ id: item.id, label: item.label, count: item.count }))}
        viewId={view}
        onViewChange={setView}
        actions={barActions}
      />
    </Toolbar>
  ) : end || (fill && barActions) ? (
    <Toolbar end={<>{end}{fill && barActions}</>}>{null}</Toolbar>
  ) : null;

  const activeView = views?.find((item) => item.id === view);
  const none =
    rows.length === 0 ? (
      empty
    ) : (
      <>
        <span>{activeView?.empty && !q && !filters.length ? activeView.empty : q && !filters.length ? words.table.noMatch(q) : words.table.noMatchFilters}</span>
        {narrowed ? (
          // Only the search narrows: say that, and clear only it.
          q && !filters.length && (!views || view === everything) ? (
            <Button variant="secondary" size="xs" onClick={() => setQ("")}>
              {words.table.clearSearch}
            </Button>
          ) : (
            <Button variant="secondary" size="xs" onClick={clear}>
              {words.table.clearFilters}
            </Button>
          )
        ) : null}
      </>
    );

  // On a list screen the bar runs to the page's edge; in a card it stops at the card's inset.
  const barEnd = fill ? 0 : 16;
  const ownActs = folded && rowActions && chosen.length === 1 ? rowActions(chosen[0]!) : null;
  const choose = (action: BulkAction<T>) => (action.confirm ? setAsking(action) : run(action));
  const bulk =
    selection && selected.length ? (
      <SelectionBar
        compact={selection.floating && (tight || shownColumns.length < columns.length)}
        count={selected.length}
        total={found.length}
        actions={selection.actions.map(action => ({ id: action.id, label: action.label, onSelect: () => choose(action) }))}
        onClear={() => setSelected([])}
        onSelectAll={selection.floating ? () => setSelected(foundIds) : undefined}
        table={selection.floating ? undefined : {
          style: { insetInlineStart: barStart, insetInlineEnd: barEnd },
          ownActs: hasNode(ownActs) ? <span className="flex shrink-0 items-center gap-1">{ownActs}</span> : null,
        }}
      />
    ) : null;
  const question = asking?.confirm?.(chosen);

  const content =
    showingBoard && board ? (
      board(found)
    ) : found.length ? (
      <>
        <div
          ref={wrap}
          onScrollCapture={fill ? measure : undefined}
          onClickCapture={(event) => {
            shift.current = event.shiftKey && Boolean((event.target as HTMLElement).closest("tbody [role=checkbox]"));
          }}
          data-tight={tight || undefined}
          data-bulk={bulk && !selection?.floating ? "" : undefined}
          className={cn("relative flex min-h-0 flex-1 flex-col", !fill && "px-4")}
        >
          <DataTable
            className={cn(TABLE, fill && FILL)}
            variant="flat"
            density={config.density === "compact" ? "compact" : "default"}
            label={label}
            columns={shownColumns}
            rows={pageRows}
            rowDetail={rowDetail}
            getRowId={getRowId}
            pageSize={Math.max(1, pageRows.length)}
            sort={sort}
            onSortChange={setSort}
            rowActions={folded ? undefined : acting}
            selectable={Boolean(selection)}
            selected={selected}
            onSelectedChange={onSelected}
            sideways={sideways}
            coveredBar={fill}
          />
          {bulk && selection?.floating ? <div className="sticky bottom-2 z-10 mx-auto mt-2 w-full max-w-lg">{bulk}</div> : bulk}
          {fill ? (
            <>
              <div aria-hidden data-on={edge.top || undefined} className="table-fade table-fade-top" />
              <div aria-hidden data-on={edge.bottom || undefined} className="table-fade table-fade-bottom" />
              <div ref={shareFoot} className="table-pager-slot pointer-events-none">
                <TablePager floating page={page} pageSize={pageSize} count={found.length} total={all} noun={noun} onPage={setPage} />
              </div>
            </>
          ) : null}
        </div>
        {fill ? null : <TablePager numbered={numberedPages} page={page} pageSize={pageSize} count={found.length} total={all} noun={noun} onPage={setPage} />}
      </>
    ) : (
      <div className={cn("flex flex-wrap items-center gap-3 text-sm text-ink-tertiary", fill ? "px-3 py-6" : "px-4 pb-4")}>{none}</div>
    );

  const dialog = asking && question ? (
    <ConfirmDialog open onClose={() => setAsking(null)} act={asking.label} title={question.title} description={question.description} danger={question.danger} onConfirm={() => run(asking)} />
  ) : null;

  // A list screen: the bar and the table hang straight on the page's paper, no card and no title.
  if (fill) {
    return (
      <div data-table-ground className={cn("flex min-h-96 min-w-0 flex-1 flex-col gap-3", className)}>
        {toolbar}
        {overview}
        {summaryPanel}
        <div className="flex min-h-0 flex-1 flex-col">{content}</div>
        {dialog}
      </div>
    );
  }

  return (
    <Panel
      blockTitle={blockTitle}
      className={className}
      title={title}
      hint={hint}
      aside={
        !hasBar && barActions ? (
          <>
            {aside}
            {barActions}
          </>
        ) : (
          aside
        )
      }
      searchBar={hasBar ? toolbar : undefined}
      toolbar={!hasBar ? toolbar : undefined}
    >
      {overview}
      {summaryPanel}
      {content}
      {dialog}
    </Panel>
  );
}

/** Whether a render gave something to draw: a row with no act gives nothing. */
function hasNode(node: ReactNode): boolean {
  return node !== null && node !== undefined && node !== false && node !== "";
}
