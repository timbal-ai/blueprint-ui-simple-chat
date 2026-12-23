import { useLocation } from "react-router-dom";

import { readAddress } from "@/house/list/table-address";
import { shownRows } from "@/house/list/table-filter";
import type { HeaderStep } from "@/house/menu/header-actions";
import { useApiQuery } from "@/lib/api/use-api-query";
import { neighbours, readOrigin, useRecordReturn } from "@/lib/list-return";

import type { Machine, Person } from "./record-data";

/** Share each list's searchable words and sort values with its previous/next links. */
interface RecordList<T> {
  path: string;
  collection: string;
  text: (row: T) => string;
  order: Record<string, (row: T) => string | number>;
}

export const fleet = {
  path: "/gallery/screens/fleet",
  collection: "/api/gallery/machines",
  text: (m) => `${m.name} ${m.depot}`,
  order: { name: (m) => m.name, depot: (m) => m.depot, rate: (m) => m.dayRate },
} satisfies RecordList<Machine>;

export const people = {
  path: "/gallery/screens/people",
  collection: "/api/gallery/people",
  text: (p) => `${p.name} ${p.role}`,
  order: { name: (p) => p.name, site: (p) => p.site },
} satisfies RecordList<Person>;

/** A direct link has no steps. Keep the list context through steps and child routes. */
export function fromList(path: string, id: string, search: string) {
  const params = new URLSearchParams(search);
  params.set("via", "list");
  return `${path}/${encodeURIComponent(id)}?${params}`;
}

export function listHref(path: string, search: string, state?: unknown) {
  const origin = readOrigin(state, path);
  if (origin) return path + origin.search;
  const params = new URLSearchParams(search);
  if (params.get("via") !== "list") return path + search;
  params.delete("via");
  return params.size ? `${path}?${params}` : path;
}

/** Use the same origin and order for table rows, board cards and agenda bars. */
export function recordSteps<T extends object>(rows: { previous?: T; next?: T }, path: (row: T) => string, state: unknown): HeaderStep | undefined {
  if (!rows.previous && !rows.next) return;
  return { previous: rows.previous && path(rows.previous), next: rows.next && path(rows.next), state };
}

export function useRecordSteps<T extends { id: string }>(list: RecordList<T>, id: string): HeaderStep | undefined {
  const { search } = useLocation();
  const way = useRecordReturn(list.path);
  const params = new URLSearchParams(search);
  const { data } = useApiQuery<T[]>(params.get("via") === "list" ? list.collection : null);
  if (!data) return;
  const { query, sort } = readAddress(params, {});
  const sortBy = sort && Object.hasOwn(list.order, sort.id) ? list.order[sort.id] : undefined;
  const shown = shownRows(data, { query, search: list, sort, sortBy });
  return recordSteps(neighbours(shown, (row) => row.id === id), (row) => `${list.path}/${encodeURIComponent(row.id)}${search}`, way.state);
}
