import { daysBetween } from "@/house/format";
import type { SkeletonPage } from "@/house/layout/page-skeleton";
import type { StateDef } from "@/house/state/define";

/** One column of a cover grid: a day (`date`, YYYY-MM-DD) or any key the rows are planned against. */
export interface CoverColumn {
  id: string;
  /** The day it is: the head says its weekday and number, and today is marked. */
  date?: string;
  /** The head's words when the column is not a day ("Forklift", "Night"). */
  label?: string;
  staffing?: { filled: number; total: number };
}

/** One row: a slot to cover (a shift, a post), a person or a unit. */
export interface CoverRow {
  id: string;
  label: string;
  /** One quiet line under the label: the hours of a slot, a person's planned hours against target. */
  detail?: string;
  workload?: { hours: number; target: number };
  /** The row is a person: their initials go before the name. */
  person?: boolean;
  /** The group it is drawn under (a site, a team), by `CoverGroup.id`. */
  group?: string;
}

export interface CoverGroup {
  id: string;
  label: string;
}

/** What one row needs on one column, and who or what is in it. A pair with no cell is not needed. */
export interface CoverCell {
  readOnly?: boolean;
  warning?: string;
  hatched?: boolean;
  row: string;
  column: string;
  /** Who is in it, as the cell should say them (short names). */
  people?: string[];
  /** The cell's own short line: "07–15", "On hire". */
  text?: string;
  /** How many it needs and how many it has: short of `need`, the grid says the gap ("Nobody", "1 short"). */
  have?: number;
  need?: number;
  /** The day it stops being valid (YYYY-MM-DD), for a grid of certificates or inspections: near or past, the grid says so. */
  expires?: string;
  /** Needed and not there at all (a certificate never held). */
  missing?: boolean;
  /** A state of the product's own (a key of `src/app/states.ts`, or a state written out): only when the product has one to say. */
  state?: string | StateDef;
  /** Booked but not yet real: stripes over the fill. */
  planned?: boolean;
}

export const coverKey = (row: string, column: string) => JSON.stringify([row, column]);
export const coveredBy = (cell: CoverCell) => cell.have ?? cell.people?.length ?? 0;

/** The rows in the order they are drawn, under their groups (rows with no group first, then each group in its order). */
export function coverSections(rows: CoverRow[], groups: CoverGroup[] = []) {
  const known = new Set(groups.map((group) => group.id));
  const loose = rows.filter((row) => !row.group || !known.has(row.group));
  return [
    ...(loose.length > 0 ? [{ group: undefined, rows: loose }] : []),
    ...groups.map((group) => ({ group, rows: rows.filter((row) => row.group === group.id) })).filter((section) => section.rows.length > 0),
  ];
}

/** What a cell lacks, as the grid says it: nobody or too few in it, past or near its expiry, missing. */
export type CoverGap =
  | { kind: "nobody"; tone: "danger" }
  | { kind: "short"; tone: "warning"; missing: number }
  | { kind: "expired"; tone: "danger"; date: string }
  | { kind: "expiring"; tone: "warning"; date: string; days: number }
  | { kind: "missing"; tone: "danger" };

export function gapOf(cell: CoverCell, today: string, soon: number): CoverGap | null {
  if (cell.missing) return { kind: "missing", tone: "danger" };
  if (cell.need !== undefined && cell.need > 0) {
    const have = coveredBy(cell);
    if (have <= 0) return { kind: "nobody", tone: "danger" };
    if (have < cell.need) return { kind: "short", tone: "warning", missing: cell.need - have };
  }
  if (cell.expires) {
    const days = daysBetween(today, cell.expires);
    if (days < 0) return { kind: "expired", tone: "danger", date: cell.expires };
    if (days <= soon) return { kind: "expiring", tone: "warning", date: cell.expires, days };
  }
  return null;
}

/** The boxes `PageState` draws while a cover grid loads: the bar above it, then the grid. */
export const COVER_GRID_SKELETON: SkeletonPage = { gap: "gap-4", bands: [{ height: 36 }, { height: 440 }] };
