import type { ChecklistPhase, ChecklistTask } from "@/house/record/checklist";

/** The day of a wedding at an estate, as the person who runs it lives it. */
export const BEFORE = [
  { id: "flowers", at: "8:00", title: "Flowers unloaded", note: "Verde Studio · chapel and 14 tables" },
  { id: "power", at: "9:30", title: "Generator tested", note: "Lawn · 40 kW" },
];
export const AFTER = [
  { id: "band", at: "13:15", title: "The band sets up", note: "Tern Quartet · needs the lawn socket free" },
  { id: "guests", at: "16:30", title: "Two coaches arrive", note: "118 guests · north gate" },
  { id: "vows", at: "17:00", title: "Ceremony", note: "Chapel, or the hall if it rains" },
  { id: "dinner", at: "19:30", title: "Dinner", note: "14 tables · 9 without gluten" },
  { id: "close", at: "2:00", title: "Lights out", note: "Neighbours’ limit: music down from 1:00" },
];

export const KITCHEN: ChecklistPhase[] = [{ id: "kitchen", label: "Before noon" }];
export const TASKS: ChecklistTask[] = [
  { id: "cold", title: "Cold van plugged in and at 3 °C", phase: "kitchen", done: true },
  { id: "menus", title: "Nine menus without gluten counted by hand", phase: "kitchen", done: false },
  { id: "cake", title: "Cake in the cellar, not in the marquee", phase: "kitchen", done: false },
];

/** Chance of rain by hour, from noon to midnight. */
export const RAIN = [5, 5, 10, 20, 45, 60, 55, 30, 15, 10, 5, 5];
export const RAIN_AT = { hour: "17:00", chance: 60, decide: "15:00" };
