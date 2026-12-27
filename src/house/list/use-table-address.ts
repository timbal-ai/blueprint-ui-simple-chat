import { startTransition, useCallback, useLayoutEffect, useMemo, useOptimistic, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

import { readAddress, writeAddress, type TableAddress, type TableAddressSpec } from "@/house/list/table-address";
import type { TableFilter } from "@/house/list/table-filter";
import type { DataTableSort } from "@/house/controls/data-table";

/**
 * A list whose search, filters, view, order and page live in the address, so it can
 * be linked, reloaded and come back to as it was left. Spread it on the table:
 *
 *   const address = useTableAddress({ filters: { status: "status" }, defaultView: "open" });
 *   <TablePanel {...address} rows={rows} … />
 *
 * A change replaces the entry in the history: Back leaves the screen, it does
 * not step through every keystroke.
 */
export function useTableAddress(spec: TableAddressSpec = {}) {
  const [params, setParams] = useSearchParams();
  const { state: historyState } = useLocation();
  const raw = params.toString();
  const names = JSON.stringify(spec);
  // The spec is read by value: a literal written inline on every render is the same address.
  const stable = useMemo<TableAddressSpec>(() => JSON.parse(names), [names]);
  const address = useMemo(() => readAddress(new URLSearchParams(raw), stable), [raw, stable]);
  // BrowserRouter transitions to the new URL. Echo edits immediately, and
  // merge the next gesture with the visible state (e.g. switch view, then
  // clear the search before the first navigation has rendered).
  const [state, show] = useOptimistic(address);
  // One gesture may change two things (a filter, and the words that found it) before anything renders:
  // each change starts from the one before it, and every render puts this back on what is shown.
  const latest = useRef(state);
  useLayoutEffect(() => { latest.current = state; });

  const update = useCallback(
    (change: Partial<TableAddress>) => {
      const next = { ...latest.current, page: 1, ...change };
      latest.current = next;
      startTransition(() => {
        show(next);
        setParams((current) => writeAddress(next, stable, current), { replace: true, state: historyState });
      });
    },
    [show, setParams, stable, historyState],
  );

  return {
    query: state.query,
    onQueryChange: useCallback((query: string) => update({ query }), [update]),
    filters: state.filters,
    onFiltersChange: useCallback((filters: TableFilter[]) => update({ filters }), [update]),
    viewId: state.viewId,
    onViewChange: useCallback((viewId: string) => update({ viewId }), [update]),
    page: state.page ?? 1,
    onPageChange: useCallback((page: number) => update({ page }), [update]),
    sort: state.sort,
    onSortChange: useCallback((sort: DataTableSort) => update({ sort }), [update]),
  };
}

/** What a block with a list takes as `address`: its search, filters, order and page live in the URL. */
export type ListAddress = ReturnType<typeof useTableAddress>;
