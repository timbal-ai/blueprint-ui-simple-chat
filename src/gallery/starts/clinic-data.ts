import { addDays } from "@/house/format";
import type { Goal } from "@/house/charts/goal-rings-model";
import type { Counter } from "@/house/planning/service-walk-in-queue";
import type { TimelineItem, TimelineRow, TimelineState } from "@/house/time/resource-timeline";

/** Half hours of the morning, a column each. The timeline counts days, so each slot stands on a day of its own. */
export const SLOTS = ["9:00", "9:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30"];
export const AXIS_FROM = "2026-01-01";
const slot = (index: number) => addDays(AXIS_FROM, index);

export const ROOM_ROWS: TimelineRow[] = [
  { id: "1", label: "Room 1", meta: "Dr. Ellison" },
  { id: "2", label: "Room 2", meta: "Dr. Reyes" },
  { id: "3", label: "Room 3", meta: "Nurse Varga" },
  { id: "4", label: "Room 4", meta: "Dr. Park" },
];

export const VISIT_LOOKS: Record<string, TimelineState> = {
  in: { label: "Inside now", look: "solid" },
  booked: { label: "Booked", look: "soft" },
  late: { label: "Running late", look: "outline", hue: "var(--tone-warning-mark)" },
  done: { label: "Seen", look: "faint" },
};

const visit = (row: string, from: number, slots: number, label: string, state: string): TimelineItem => ({ id: `${row}-${from}`, row, start: slot(from), end: slot(from + slots - 1), label, state });

export const VISITS_TODAY: TimelineItem[] = [
  visit("1", 0, 1, "Omar K.", "done"), visit("1", 1, 2, "Lucía N.", "in"), visit("1", 3, 1, "Hugo F.", "booked"), visit("1", 5, 2, "Clara R.", "booked"), visit("1", 8, 1, "Iker S.", "booked"),
  visit("2", 0, 2, "Nerea L.", "done"), visit("2", 2, 2, "Bruno B.", "late"), visit("2", 4, 1, "Aina R.", "booked"), visit("2", 6, 2, "Marta O.", "booked"),
  visit("3", 0, 1, "Blood test", "done"), visit("3", 1, 1, "Blood test", "done"), visit("3", 2, 1, "Dressing", "in"), visit("3", 4, 1, "Vaccines", "booked"), visit("3", 5, 1, "Vaccines", "booked"), visit("3", 7, 2, "Stitches", "booked"),
  visit("4", 0, 1, "Pau M.", "done"), visit("4", 1, 1, "Ema R.", "done"), visit("4", 2, 3, "First visit, Sara P.", "in"), visit("4", 6, 1, "Max L.", "booked"), visit("4", 7, 1, "Una S.", "booked"),
];

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
export const TICKETS = {
  "A-14": { service: "Prescription", since: ago(4) },
  "A-15": { service: "Fever, a child", since: ago(18) },
  "A-16": { service: "Certificate", since: ago(11) },
  "A-17": { service: "Dressing", since: ago(6) },
};
export const DESKS: { counters: Counter[]; waiting: string[] } = {
  counters: [
    { id: "a", label: "Desk 1", agent: "Irene Castán" },
    { id: "b", label: "Desk 2", agent: "Pablo Sesé", ticket: "A-14" },
  ],
  waiting: ["A-15", "A-16", "A-17"],
};

const hump = (hour: number, peak: number, width: number) => Math.exp(-(((hour - peak) / width) ** 2));
/** Monday to Sunday, midnight to midnight; closed at the weekend. */
export const ARRIVALS = Array.from({ length: 7 }, (_, weekday) => Array.from({ length: 24 }, (_, hour) => (weekday > 4 || hour < 8 || hour > 20 ? 0 : Math.round((weekday === 0 ? 26 : 18) * hump(hour, 10, 1.8) + 14 * hump(hour, 17, 1.6)))));

export const CLINIC_GOALS: Goal[] = [
  { label: "Appointments kept", value: 118, target: 130 },
  { label: "Results sent in a day", value: 41, target: 52 },
  { label: "Walk-ins seen", value: 23, target: 40 },
];
