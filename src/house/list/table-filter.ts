import type { ReactNode } from "react";

import { collate } from "@/house/format";
import type { DataTableSort } from "@/house/controls/data-table";

/**
 * What a list can be narrowed by, as data. A page describes each field once
 * (`TableField`) and `TablePanel` draws the bar, keeps the tokens and filters
 * the rows. Nothing here is a component, so a page that steps through rows
 * (previous, next) can ask for the same rows the table shows with `shownRows`.
 */

export interface TableOption {
  value: string;
  label: string;
  /** Overrides the count the bar works out from the rows (those the other filters leave). */
  count?: number;
}

export interface TableField<T> {
  id: string;
  /** "Status", "Team": the token reads "Status is …". */
  label: string;
  /** Built from the rows, never from a fixed list. A field with fewer than two options is not offered. */
  options: TableOption[];
  /** The value or values of this field in a row. Nothing (or an empty list) means the row has none. */
  value: (row: T) => string | string[] | null | undefined;
}

/** One applied filter: the field, whether the rows must have one of the values or none of them, and the values. */
export interface TableFilter {
  field: string;
  values: string[];
  /** "Is not": the rows that have none of the values. */
  not?: boolean;
}

/** The small menu at the start of the bar: the one primary split of a list (the reference's "All"). */
export interface TableView<T> {
  id: string;
  label: string;
  /** The rows of this view. Leave it out for the view that shows everything. */
  match?: (row: T) => boolean;
  /** Shown beside the label in the menu. */
  count?: number;
  /** What the table says when this view alone has no rows. */
  empty?: ReactNode;
}

/** Lower case, without accents: "north" finds "NORTH" and "cafe" finds "café". */
export const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Whether every word of `query` is somewhere in `text`, in any order. */
export function matchesWords(text: string, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold(text);
  return words.every((word) => hay.includes(word));
}

const valuesOf = <T>(field: TableField<T>, row: T): string[] => {
  const value = field.value(row);
  if (value == null || value === "") return [];
  return Array.isArray(value) ? value : [value];
};

/** Whether a row passes one filter. */
export function passes<T>(row: T, field: TableField<T>, filter: TableFilter): boolean {
  if (!filter.values.length) return true;
  const have = valuesOf(field, row);
  const hit = filter.values.some((value) => have.includes(value));
  return filter.not ? !hit : hit;
}

export interface TableSpec<T> {
  search?: { text: (row: T) => string };
  fields?: TableField<T>[];
  filters?: TableFilter[];
  query?: string;
  views?: TableView<T>[];
  viewId?: string;
  sort?: DataTableSort;
  /** The sorted column's `sortValue`. */
  sortBy?: (row: T) => string | number;
}

/** The rows after the view, the search and the filters (not yet in order). */
export function matchRows<T>(rows: T[], spec: TableSpec<T>, skip?: string): T[] {
  const { search, fields = [], filters = [], query = "", views, viewId } = spec;
  const view = views?.find((item) => item.id === viewId);
  const byId = new Map(fields.map((field) => [field.id, field]));
  return rows.filter((row) => {
    if (view?.match && !view.match(row)) return false;
    if (search && query && !matchesWords(search.text(row), query)) return false;
    for (const filter of filters) {
      if (filter.field === skip) continue;
      const field = byId.get(filter.field);
      if (field && !passes(row, field, filter)) return false;
    }
    return true;
  });
}

const compare = (left: string | number, right: string | number) =>
  typeof left === typeof right && typeof left === "number" ? left - Number(right) : collate(`${left}`, `${right}`);

/** The table's order: each row's value is read once, numbers go by size and text by its numbers and letters. */
function sortRows<T>(rows: T[], sort: DataTableSort, valueOf: ((row: T) => string | number) | undefined): T[] {
  if (!sort || !valueOf) return rows;
  const turn = sort.dir === "desc" ? -1 : 1;
  const keyed = rows.map((row) => ({ row, value: valueOf(row) }));
  keyed.sort((one, other) => turn * compare(one.value, other.value));
  return keyed.map(({ row }) => row);
}

/**
 * The rows exactly as the table shows them, before paging: the same view,
 * search, filters and order. A page that steps through records takes its
 * previous and next from this, with the same state it gives the table.
 */
export function shownRows<T>(rows: T[], spec: TableSpec<T>): T[] {
  return sortRows(matchRows(rows, spec), spec.sort ?? null, spec.sortBy);
}

/** How many rows each value of a field would leave under every other filter. */
export function countsFor<T>(rows: T[], spec: TableSpec<T>, field: TableField<T>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of matchRows(rows, spec, field.id)) for (const value of valuesOf(field, row)) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

/**
 * The options of a field, worked out from the rows: one per distinct value,
 * in the order of `label` (the project's language) unless `order` says otherwise.
 * `pick` gives the value or values of a row; `label` names a value.
 */
export function optionsFrom<T>(
  rows: T[],
  pick: (row: T) => string | string[] | null | undefined,
  label: (value: string) => string = (value) => value,
  order?: (a: TableOption, b: TableOption) => number,
): TableOption[] {
  const seen = new Set<string>();
  for (const row of rows) {
    const value = pick(row);
    for (const one of Array.isArray(value) ? value : [value]) if (one) seen.add(one);
  }
  return [...seen].map((value) => ({ value, label: label(value) })).sort(order ?? ((a, b) => collate(a.label, b.label)));
}

/* ── the address ─────────────────────────────────────────────────── */
// A page that keeps its filters in the address maps a parameter to a field:
// `?status=open,waiting` is "Status is Open, Waiting"; a leading "!" is "is not".

/** One value as `filtersToParams` wrote it (a comma inside a value is `%2C`). An address typed or pasted by hand may not decode: it is then read as it is. */
function decodeValue(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** The filters a set of parameters describes. `names` maps a parameter to a field id. */
export function filtersFromParams(params: URLSearchParams, names: Record<string, string>): TableFilter[] {
  const out: TableFilter[] = [];
  for (const [param, field] of Object.entries(names)) {
    const raw = params.get(param);
    if (!raw) continue;
    const not = raw.startsWith("!");
    const values = (not ? raw.slice(1) : raw).split(",").map(decodeValue).filter(Boolean);
    if (values.length) out.push({ field, values, ...(not ? { not } : null) });
  }
  return out;
}

/** The parameters for a set of filters: the reverse of `filtersFromParams`. A parameter with no filter is deleted. */
export function filtersToParams(filters: TableFilter[], names: Record<string, string>, into: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(into);
  for (const [param, field] of Object.entries(names)) {
    const filter = filters.find((item) => item.field === field && item.values.length);
    if (filter) next.set(param, `${filter.not ? "!" : ""}${filter.values.map(encodeURIComponent).join(",")}`);
    else next.delete(param);
  }
  return next;
}

/** `filters` with one field set to `values` (and no filter for it when there are none). */
export function withFilter(filters: TableFilter[], field: string, values: string[], not?: boolean): TableFilter[] {
  const rest = filters.filter((item) => item.field !== field);
  return values.length ? [...rest, { field, values, ...(not ? { not } : null) }] : rest;
}
