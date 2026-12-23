/**
 * Which rows are chosen, as data: what a click on a row's box, a shift-click
 * and the header's box do. `TablePanel` keeps the ids; nothing here renders.
 */

/** The header's box: on when every row on the page is chosen, mixed when some are. */
export function pageState(pageIds: string[], selected: string[]): boolean | "mixed" {
  const picked = new Set(selected);
  const on = pageIds.filter((id) => picked.has(id)).length;
  if (on === 0) return false;
  return on === pageIds.length ? true : "mixed";
}

/**
 * The choice after a row's box is clicked. With shift, every row between the
 * last one clicked (`anchor`) and this one, in the order the table shows them,
 * takes the clicked row's new state; without, only the row changes.
 */
export function toggleRow(order: string[], selected: string[], id: string, { anchor, range }: { anchor: string | null; range: boolean }): string[] {
  const on = !selected.includes(id);
  const from = anchor === null ? -1 : order.indexOf(anchor);
  const to = order.indexOf(id);
  const span = range && from >= 0 && to >= 0 ? order.slice(Math.min(from, to), Math.max(from, to) + 1) : [id];
  if (on) return [...selected, ...span.filter((item) => !selected.includes(item))];
  return selected.filter((item) => !span.includes(item));
}

/** The one row whose box changed between two choices, when only one did. */
export function changedRow(before: string[], after: string[]): string | null {
  const added = after.filter((id) => !before.includes(id));
  const removed = before.filter((id) => !after.includes(id));
  if (added.length + removed.length !== 1) return null;
  return added[0] ?? removed[0];
}

/** The ids still chosen once the rows change: a row that left the list leaves the choice. */
export function keepPresent(selected: string[], ids: string[]): string[] {
  const present = new Set(ids);
  const kept = selected.filter((id) => present.has(id));
  return kept.length === selected.length ? selected : kept;
}
