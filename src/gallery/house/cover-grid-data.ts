import { addDays, daysBetween } from "@/house/format";
import type { CoverCell, CoverGroup, CoverRow } from "@/house/time/cover-grid-model";

/** The week the sample opens on, Monday first, and the day it calls today. */
export const WEEK_START = "2026-12-21";
export const TODAY = "2026-12-22";

export const SITES: CoverGroup[] = [
  { id: "north", label: "North depot" },
  { id: "port", label: "Port depot" },
];

/** A row per slot to fill at each depot, with its hours and how many it needs on a weekday and at the weekend. */
const SLOTS = [
  { id: "early", label: "Early", detail: "06:00–14:00", weekday: 3, weekend: 2 },
  { id: "late", label: "Late", detail: "14:00–22:00", weekday: 3, weekend: 2 },
  { id: "night", label: "Night", detail: "22:00–06:00", weekday: 2, weekend: 1 },
  { id: "call", label: "On call", detail: "24 h", weekday: 1, weekend: 1 },
];

export const ROWS: CoverRow[] = SITES.flatMap((site) => SLOTS.map((slot) => ({ id: `${site.id}-${slot.id}`, label: slot.label, detail: slot.detail, group: site.id })));

const TEAM: Record<string, string[]> = {
  north: ["Ana R.", "Luis M.", "Marta P.", "Iker S.", "Nuria B.", "Pau G.", "Elena C.", "Raúl T.", "Sara V.", "Hugo L."],
  port: ["Clara D.", "Jon E.", "Irene F.", "Omar K.", "Lucía N.", "Teo Q.", "Alba H.", "Dani W."],
};

/** Who is short, for the sample: [depot, slot, day of the week, how many are missing]. */
const SHORT: [string, string, number, number][] = [
  ["north", "night", 2, 1],
  ["north", "early", 5, 2],
  ["port", "late", 1, 1],
  ["port", "call", 6, 1],
  ["port", "night", 4, 2],
];

/** The week's cells: every slot needed every day, filled from the depot's team in turn, with the gaps above left open. */
export function weekCells(start: string, days = 7): CoverCell[] {
  const cells: CoverCell[] = [];
  const offset = daysBetween(WEEK_START, start);
  for (const site of SITES) {
    let turn = 0;
    for (let d = 0; d < days; d += 1) {
      if (d % 7 === 0) turn = 0;
      const weekend = d % 7 >= 5;
      for (const slot of SLOTS) {
        const need = weekend ? slot.weekend : slot.weekday;
        const missing = SHORT.find(([s, sl, day]) => s === site.id && sl === slot.id && day === offset + d)?.[3] ?? 0;
        const have = Math.max(0, need - missing);
        const team = TEAM[site.id];
        const people = Array.from({ length: have }, (_, i) => team[(turn + i) % team.length]);
        turn += have;
        cells.push({
          row: `${site.id}-${slot.id}`,
          column: addDays(start, d),
          people,
          have,
          need,
        });
      }
    }
  }
  return cells;
}
