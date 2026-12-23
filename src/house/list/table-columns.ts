import { useCallback, useState } from "react";

import { storageKey } from "@/lib/storage";

export type { TableColumn } from "@/house/list/table-fit";

/**
 * What a person chose for one table: the order of the columns after the first, the ones hidden, and the ones shown
 * whatever the width (brought back from the columns menu after they stepped out for lack of room).
 */
export interface ColumnPrefs {
  order: string[];
  hidden: string[];
  shown: string[];
}

const EMPTY: ColumnPrefs = { order: [], hidden: [], shown: [] };
const key = (table: string) => storageKey(`table:${table}`);

const ids = (value: unknown) => (Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : []);

function read(table: string): ColumnPrefs {
  try {
    const raw = window.localStorage.getItem(key(table));
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<ColumnPrefs>;
    return { order: ids(parsed.order), hidden: ids(parsed.hidden), shown: ids(parsed.shown) };
  } catch {
    return EMPTY;
  }
}

export const isDefault = (prefs: ColumnPrefs) => !prefs.order.length && !prefs.hidden.length && !prefs.shown.length;

function write(table: string, prefs: ColumnPrefs) {
  try {
    if (isDefault(prefs)) window.localStorage.removeItem(key(table));
    else window.localStorage.setItem(key(table), JSON.stringify(prefs));
  } catch {
    // A full or blocked store only costs the person their choice on the next visit.
  }
}

/** The column ids in the order a person set, with those they never saw (a new column) after, in the page's own order. */
export function orderedIds(ids: string[], prefs: ColumnPrefs): string[] {
  const [first, ...rest] = ids;
  const known = prefs.order.filter((id) => rest.includes(id));
  return [first, ...known, ...rest.filter((id) => !known.includes(id))].filter((id): id is string => id !== undefined);
}

/** The columns of a table as a person arranged them: the first stays first and visible. */
export function arrange<C extends { id: string }>(columns: C[], prefs: ColumnPrefs): C[] {
  const byId = new Map(columns.map((column) => [column.id, column]));
  const first = columns[0]?.id;
  return orderedIds(
    columns.map((column) => column.id),
    prefs,
  )
    .filter((id) => id === first || !prefs.hidden.includes(id))
    .map((id) => byId.get(id)!);
}

/** The choice for one table, kept in `localStorage` under the table's id. */
export function useColumnPrefs(table: string) {
  const [state, setState] = useState(() => ({ table, prefs: read(table) }));
  // A table whose id changes (the same page, another list) reads its own choice.
  const prefs = state.table === table ? state.prefs : read(table);

  const update = useCallback(
    (change: (previous: ColumnPrefs) => ColumnPrefs) => {
      setState((current) => {
        const next = change(current.table === table ? current.prefs : read(table));
        write(table, next);
        return { table, prefs: next };
      });
    },
    [table],
  );

  const setOrder = useCallback((order: string[]) => update((previous) => ({ ...previous, order })), [update]);
  /** Shown is shown whatever the width: a person who asks for a column gets it, and the table then moves sideways if it must. */
  const setShown = useCallback(
    (id: string, on: boolean) =>
      update((previous) => ({
        ...previous,
        hidden: on ? previous.hidden.filter((item) => item !== id) : [...new Set([...previous.hidden, id])],
        shown: on ? [...new Set([...previous.shown, id])] : previous.shown.filter((item) => item !== id),
      })),
    [update],
  );
  const reset = useCallback(() => update(() => EMPTY), [update]);

  return { prefs, setOrder, setShown, reset };
}
