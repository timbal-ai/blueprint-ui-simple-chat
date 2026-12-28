import { addDays, dayMonth, money, today } from "@/house/format";
import type { ListGroup } from "@/house/list/grouped-list";
import type { TimelineItem, TimelineRow, TimelineState } from "@/house/time/resource-timeline";

const PAST = [61, 58, 63, 71, 66, 59, 54, 57, 52, 49, 46, 48];
const AHEAD = [44, 39, 41, 33, 26, 18, 24, 31];

/** The balance at the end of each week: twelve past, eight ahead with what is due and what is owed. */
export const CASH = [
  ...PAST.map((value, index) => ({ label: dayMonth(addDays(today(), (index - 11) * 7)), value: value * 1000 })),
  ...AHEAD.map((value, index) => ({ label: dayMonth(addDays(today(), (index + 1) * 7)), value: value * 1000, low: (value - 3 - index * 1.4) * 1000, high: (value + 3 + index * 2.2) * 1000 })),
];
export const CASH_FROM = PAST.length;
/** The worst week of the ones ahead. */
export const LOW = CASH.slice(CASH_FROM).reduce((low, week) => (week.value < low.value ? week : low));

export const TO_INVOICE: ListGroup[] = [
  {
    id: "past",
    label: "Its date has passed",
    rows: [
      { id: "l1", title: "Clinic extension", description: "Works, second payment", trailing: money(22_800) },
      { id: "l2", title: "Plaza Mayor", description: "Basic design delivered", trailing: money(12_300) },
    ],
  },
  {
    id: "week",
    label: "This week",
    rows: [
      { id: "l3", title: "Marenys Port hotel", description: "Site start", trailing: money(28_650) },
      { id: "l4", title: "Ruzafa offices", description: "Licence granted", trailing: money(10_800) },
    ],
  },
];

export const HOURS = [
  { label: "Benlloch house", actual: 468, target: 400, bands: [300, 380] as const },
  { label: "Day centre", actual: 648, target: 600, bands: [450, 570] as const },
  { label: "Marenys flats", actual: 512, target: 550, bands: [410, 520] as const },
  { label: "Alcora homes", actual: 702, target: 900, bands: [675, 855] as const },
];

export const DELIVERY_FROM = today();
const day = (offset: number) => addDays(DELIVERY_FROM, offset);

export const PROJECT_ROWS: TimelineRow[] = [
  { id: "alcora", label: "Alcora homes", meta: "Elena Marín" },
  { id: "centre", label: "Day centre", meta: "Marcos Ibáñez" },
  { id: "benlloch", label: "Benlloch house", meta: "Lucía Ferrer" },
  { id: "marenys", label: "Marenys flats", meta: "Elena Marín" },
];

export const DELIVERY_STATES: Record<string, TimelineState> = {
  work: { label: "In progress", look: "soft" },
  now: { label: "Due this week", look: "solid" },
  waits: { label: "Waits for the client", look: "outline", hue: "var(--tone-warning-mark)" },
};

export const DELIVERIES: TimelineItem[] = [
  { id: "d1", row: "alcora", start: day(1), end: day(9), label: "Execution drawings", state: "work" },
  { id: "d2", row: "alcora", start: day(12), end: day(17), label: "Structure review", state: "work" },
  { id: "d3", row: "centre", start: day(0), end: day(5), label: "Licence answers", state: "now" },
  { id: "d4", row: "centre", start: day(8), end: day(14), label: "Fire report", state: "waits" },
  { id: "d5", row: "benlloch", start: day(2), end: day(4), label: "Kitchen plan", state: "now" },
  { id: "d6", row: "marenys", start: day(3), end: day(13), label: "Finishes with the owner", state: "waits" },
];
