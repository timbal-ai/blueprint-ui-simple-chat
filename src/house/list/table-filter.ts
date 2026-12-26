import type { ReactNode } from "react";

import { addDays, collate, today } from "@/house/format";
import type { DataTableSort } from "@/house/controls/data-table";
import { words } from "@/house/locale";
import { formatPeriod, weekOf, monthOf, type Period } from "@/house/time/period";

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
  /**
   * `date`: `value` is an ISO day and the bar offers stretches of time ("This
   * week", "Before today", the ones that leave rows) and two days of the
   * person's own. It takes the place of a "From" and a "To" beside the bar.
   */
  kind?: "choice" | "date";
  /** Built from the rows, never from a fixed list. A field with fewer than two options is not offered. A `date` field has none. */
  options?: TableOption[];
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

/** Whether a word of `text` starts with what was typed: "vid" names "Hermanos Vidal", "ida" does not. */
export function startsAWord(text: string, query: string): boolean {
  const typed = fold(query).trim();
  return typed !== "" && ` ${fold(text)}`.includes(` ${typed}`);
}

const valuesOf = <T>(field: TableField<T>, row: T): string[] => {
  const value = field.value(row);
  if (value == null || value === "") return [];
  return Array.isArray(value) ? value : [value];
};

/* ── a date field ────────────────────────────────────────────────── */

/** A stretch of days with an end that may be open: "before today" has no first day. */
interface Span {
  from?: string;
  to?: string;
}

/** The stretches a date field can offer, in the menu's order. Each keeps its name in the address, so "This week" is still this week tomorrow. */
const SPANS: { id: string; label: string; of: (day: string) => Span }[] = [
  { id: "past", label: words.table.dates.past, of: (day) => ({ to: addDays(day, -1) }) },
  { id: "today", label: words.table.dates.today, of: (day) => ({ from: day, to: day }) },
  { id: "week", label: words.table.dates.week, of: weekOf },
  { id: "next-7", label: words.table.dates.next7, of: (day) => ({ from: day, to: addDays(day, 6) }) },
  { id: "month", label: words.table.dates.month, of: monthOf },
  { id: "last-month", label: words.table.dates.lastMonth, of: (day) => monthOf(addDays(monthOf(day).from, -1)) },
  { id: "last-30", label: words.table.dates.last30, of: (day) => ({ from: addDays(day, -29), to: day }) },
];

/** The stretches a date field offers where nobody has counted its rows (a bar over a map or a board). */
export const SPAN_OPTIONS: TableOption[] = SPANS.map(({ id, label }) => ({ value: id, label }));

const DAYS = /^(\d{4}-\d{2}-\d{2})?\.\.(\d{4}-\d{2}-\d{2})?$/;

/** Two days as the value of a date filter: `2026-12-01..2026-12-15`. */
export const spanValue = (period: Period) => `${period.from}..${period.to}`;

/** The two days a value names, when it names both. */
export function periodOfValue(value: string): Period | null {
  const days = DAYS.exec(value);
  return days?.[1] && days[2] ? { from: days[1], to: days[2] } : null;
}

function spanOf(value: string, day: string): Span | null {
  const named = SPANS.find((span) => span.id === value);
  if (named) return named.of(day);
  const days = DAYS.exec(value);
  return days && (days[1] || days[2]) ? { from: days[1], to: days[2] } : null;
}

/** What the token says of a date filter's value: the stretch's name, or its days. */
export function spanLabel(value: string, day = today()): string {
  const named = SPANS.find((span) => span.id === value);
  if (named) return named.label;
  const days = DAYS.exec(value);
  if (!days) return value;
  const { since, until } = words.table.dates;
  const from = days[1] && formatPeriod({ from: days[1], to: days[1] }, day);
  const to = days[2] && formatPeriod({ from: days[2], to: days[2] }, day);
  return days[1] && days[2] ? formatPeriod({ from: days[1], to: days[2] }, day) : from ? since(from) : to ? until(to) : value;
}

const within = (iso: string, value: string, day: string) => {
  const span = spanOf(value, day);
  const at = iso.slice(0, 10);
  return !!span && (!span.from || at >= span.from) && (!span.to || at <= span.to);
};

/**
 * What a field can be narrowed to, counted under every other filter but not
 * under what is being typed: those letters are choosing a value here. A date
 * field offers only the stretches that leave rows.
 */
export function choicesOf<T>(rows: T[], full: TableSpec<T>, field: TableField<T>, day = today()): TableOption[] {
  const spec = { ...full, query: "" };
  if (field.kind !== "date") {
    const counts = countsFor(rows, spec, field);
    return (field.options ?? []).map((option) => ({ ...option, count: option.count ?? counts.get(option.value) ?? 0 }));
  }
  const left = matchRows(rows, spec, field.id);
  const chosen = spec.filters?.find((filter) => filter.field === field.id)?.values ?? [];
  return SPANS.map((span) => ({ value: span.id, label: span.label, count: left.filter((row) => valuesOf(field, row).some((iso) => within(iso, span.id, day))).length }))
    .filter((option) => option.count > 0 || chosen.includes(option.value));
}

/** Whether a field has anything to choose: two values, or rows on more than one day. */
export function offers<T>(rows: T[], field: TableField<T>): boolean {
  if (field.kind !== "date") return (field.options ?? []).length >= 2;
  const first = rows.flatMap((row) => valuesOf(field, row))[0]?.slice(0, 10);
  return first !== undefined && rows.some((row) => valuesOf(field, row).some((iso) => iso.slice(0, 10) !== first));
}

/** Whether a row passes one filter. */
export function passes<T>(row: T, field: TableField<T>, filter: TableFilter, day = today()): boolean {
  if (!filter.values.length) return true;
  const have = valuesOf(field, row);
  const hit = field.kind === "date" ? filter.values.some((value) => have.some((iso) => within(iso, value, day))) : filter.values.some((value) => have.includes(value));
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

/** What a search reads in a row: the page's own text, and the words its fields say of it ("Late", "Hermanos Vidal"), so what is on screen can be found. */
function textOf<T>(row: T, search: { text: (row: T) => string }, fields: TableField<T>[]): string {
  const said = fields.flatMap((field) => (field.kind === "date" ? [] : valuesOf(field, row).map((value) => field.options?.find((option) => option.value === value)?.label ?? "")));
  return `${search.text(row)} ${said.join(" ")}`;
}

/** The rows after the view, the search and the filters (not yet in order). */
export function matchRows<T>(rows: T[], spec: TableSpec<T>, skip?: string): T[] {
  const { search, fields = [], filters = [], query = "", views, viewId } = spec;
  const view = views?.find((item) => item.id === viewId);
  const byId = new Map(fields.map((field) => [field.id, field]));
  const day = today();
  return rows.filter((row) => {
    if (view?.match && !view.match(row)) return false;
    if (search && query && !matchesWords(textOf(row, search, fields), query)) return false;
    for (const filter of filters) {
      if (filter.field === skip) continue;
      const field = byId.get(filter.field);
      if (field && !passes(row, field, filter, day)) return false;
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
