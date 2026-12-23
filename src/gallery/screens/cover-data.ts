import { addDays, calendarDay, today } from "@/house/format";
import type { CoverCell, CoverGroup, CoverRow } from "@/house/time/cover-grid-model";
import type { SelectOption } from "@/house/controls/select";

/** One slot of one day at a parcel depot, invented for the shelf's cover screen. */
export interface Shift extends CoverCell {
  id: string;
  depot: string;
}

export const DEPOTS: CoverGroup[] = [
  { id: "valley", label: "Valley depot" },
  { id: "quay", label: "Quay depot" },
];

export const DEPOT_OPTIONS: SelectOption[] = DEPOTS.map((depot) => ({ value: depot.id, label: depot.label }));

const SLOTS = [
  { id: "sort-am", label: "Morning sort", detail: "04:00–10:00", need: [3, 2] },
  { id: "sort-pm", label: "Afternoon sort", detail: "12:00–18:00", need: [3, 2] },
  { id: "loaders", label: "Night loaders", detail: "20:00–02:00", need: [2, 1] },
  { id: "yard", label: "Yard marshal", detail: "On call", need: [1, 1] },
];

export const SLOT_ROWS: CoverRow[] = DEPOTS.flatMap((depot) => SLOTS.map((slot) => ({ id: `${depot.id}-${slot.id}`, label: slot.label, detail: slot.detail, group: depot.id })));

const CREW: Record<string, string[]> = {
  valley: ["Dev A.", "Ines T.", "Kofi B.", "Lena H.", "Marco V.", "Priya S.", "Tomás R.", "Yara O.", "Bram K."],
  quay: ["Aiko M.", "Ciarán D.", "Fatou N.", "Gus P.", "Hana L.", "Ilyas C.", "Noor E."],
};

/** Where the depots are short: [depot, slot, days from this week's Monday, how many are missing]. */
const SHORT: [string, string, number, number][] = [
  ["valley", "loaders", 1, 1],
  ["valley", "sort-am", 5, 2],
  ["quay", "sort-pm", 2, 1],
  ["quay", "yard", 6, 1],
  ["quay", "loaders", 3, 1],
  ["valley", "sort-pm", 9, 1],
];

export const COVER = "/gallery/screens/cover";
export const shiftPath = (shift: Pick<Shift, "id">) => `${COVER}/${encodeURIComponent(shift.id)}`;
/** A stable stand-in id, independent of the grid's private lookup key. */
export const shiftId = (cell: Pick<CoverCell, "row" | "column">) => `${cell.row}|${cell.column}`;
export const isShort = (shift: Shift) => (shift.have ?? 0) < (shift.need ?? 0);
export const slotOf = (shift: Pick<Shift, "row">) => SLOT_ROWS.find((row) => row.id === shift.row);
export const depotOf = (shift: Pick<Shift, "depot">) => DEPOTS.find((depot) => depot.id === shift.depot);

/** The week's gaps as the grid shows them, at one depot or both: day by day, slot by slot. What previous and next walk. */
export function gapsOf(shifts: Shift[], week: string, depot: string | null) {
  const days = Array.from({ length: 7 }, (_, d) => addDays(calendarStart(week), d));
  const slots = SLOT_ROWS.map((row) => row.id);
  return shifts
    .filter((shift) => days.includes(shift.column) && (!DEPOTS.some((item) => item.id === depot) || shift.depot === depot) && isShort(shift))
    .sort((a, b) => a.column.localeCompare(b.column) || DEPOTS.findIndex((d) => d.id === a.depot) - DEPOTS.findIndex((d) => d.id === b.depot) || slots.indexOf(a.row) - slots.indexOf(b.row));
}

/** Monday of the week that holds `day`. */
export const mondayOf = (day: string) => addDays(day, -((new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7));

/** Ignore impossible days, including JS date rollover and years outside the four-digit calendar. */
export function calendarStart(raw: string | null) {
  if (raw && /^[1-9]\d{3}-\d\d-\d\d$/.test(raw) && raw > "1000-01-31" && raw < "9999-12-01") {
    const date = calendarDay(raw);
    if (Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === raw) return raw;
  }
  return mondayOf(today());
}

const FIRST = addDays(mondayOf(today()), -7);

export const SHIFTS: Shift[] = DEPOTS.flatMap((depot) => {
  let turn = 0;
  return Array.from({ length: 28 }, (_, d) => d).flatMap((d) =>
    SLOTS.map((slot) => {
      const need = slot.need[d % 7 >= 5 ? 1 : 0];
      const missing = SHORT.find(([at, id, day]) => at === depot.id && id === slot.id && day === d - 7)?.[3] ?? 0;
      const have = Math.max(0, need - missing);
      const crew = CREW[depot.id];
      const people = Array.from({ length: have }, (_, i) => crew[(turn + i) % crew.length]);
      turn += have;
      const row = `${depot.id}-${slot.id}`;
      const column = addDays(FIRST, d);
      return { id: shiftId({ row, column }), depot: depot.id, row, column, people, have, need };
    }),
  );
});
