import { filtersFromParams, filtersToParams, type TableFilter } from "@/house/list/table-filter";
import type { DataTableSort } from "@/house/controls/data-table";

/** What a list keeps in the address: `?q=north&view=open&sort=-due&status=open,waiting&page=2`. */
export interface TableAddress {
  query: string;
  filters: TableFilter[];
  viewId: string | undefined;
  sort: DataTableSort;
  /** The page of the list, from 1; the first is left out of the address. */
  page?: number;
}

export interface TableAddressSpec {
  /** Which parameter names which field: `{ status: "status", team: "owner" }`. */
  filters?: Record<string, string>;
  /** The view a bare address shows; it is left out of the address. */
  defaultView?: string;
  /** The order a bare address shows; it is left out of the address. */
  defaultSort?: DataTableSort;
}

const Q = "q";
const VIEW = "view";
const SORT = "sort";
const PAGE = "page";

/** `-due` is due, high to low; `due` low to high. */
export function sortToParam(sort: DataTableSort): string {
  return sort ? `${sort.dir === "desc" ? "-" : ""}${sort.id}` : "";
}

export function sortFromParam(raw: string | null): DataTableSort | undefined {
  if (!raw) return undefined;
  const desc = raw.startsWith("-");
  const id = desc ? raw.slice(1) : raw;
  return id ? { id, dir: desc ? "desc" : "asc" } : undefined;
}

export function readAddress(params: URLSearchParams, spec: TableAddressSpec): TableAddress {
  const page = pageFromParam(params.get(PAGE));
  return {
    query: params.get(Q) ?? "",
    filters: filtersFromParams(params, spec.filters ?? {}),
    viewId: params.get(VIEW) ?? spec.defaultView,
    sort: sortFromParam(params.get(SORT)) ?? spec.defaultSort ?? null,
    ...(page > 1 ? { page } : {}),
  };
}

/** A page number from the address: a whole number from 1, anything else the first page. */
export function pageFromParam(raw: string | null): number {
  return raw && /^[1-9]\d{0,4}$/.test(raw) ? Number(raw) : 1;
}

/** The address for a list's state: what equals the default is left out, and parameters it does not own are kept. */
export function writeAddress(state: TableAddress, spec: TableAddressSpec, into: URLSearchParams): URLSearchParams {
  const next = filtersToParams(state.filters, spec.filters ?? {}, into);
  const put = (param: string, value: string, fallback: string) => (value && value !== fallback ? next.set(param, value) : next.delete(param));
  put(Q, state.query, "");
  put(VIEW, state.viewId ?? "", spec.defaultView ?? "");
  put(SORT, sortToParam(state.sort), sortToParam(spec.defaultSort ?? null));
  put(PAGE, state.page && state.page > 1 ? String(state.page) : "", "");
  return next;
}
