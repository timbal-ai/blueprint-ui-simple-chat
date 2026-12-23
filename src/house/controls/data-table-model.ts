import { shownRows } from "@/house/list/table-filter";

export type DataTableSort = { id: string; dir: "asc" | "desc" } | null;

export function nextSort(current: DataTableSort, id: string): DataTableSort {
  if (current?.id !== id) return { id, dir: "asc" };
  return current.dir === "asc" ? { id, dir: "desc" } : null;
}

/** Use the same ordering as TablePanel and its previous / next record links. */
export function tablePage<T>(
  rows: T[],
  sort: DataTableSort,
  sortBy: ((row: T) => string | number) | undefined,
  page: number,
  pageSize: number,
) {
  const size = Math.max(1, Math.floor(pageSize));
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.max(1, Math.min(page, pages));
  const start = (current - 1) * size;
  const ordered = sort && sortBy ? shownRows(rows, { sort, sortBy }) : rows;
  return { current, pages, start, visible: ordered.slice(start, start + size) };
}

/** Keep the two ends and the current page's neighbours even for very long results. */
export function pageLinks(current: number, pages: number): (number | null)[] {
  const links: (number | null)[] = [];
  for (const n of new Set([1, current - 1, current, current + 1, pages])) {
    if (n < 1 || n > pages) continue;
    const last = links.at(-1);
    if (last && n > last + 1) links.push(n === last + 2 ? last + 1 : null);
    links.push(n);
  }
  return links;
}

/** A header change affects only this page; other pages may have selections too. */
export function setRowsChecked(selected: string[], ids: string[], checked: boolean): string[] {
  if (checked) return [...new Set([...selected, ...ids])];
  const removed = new Set(ids);
  return selected.filter((id) => !removed.has(id));
}
