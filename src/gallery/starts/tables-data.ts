import { money, num, pct } from "@/house/format";

/** Four restaurants last night, against their usual Friday. */
const NIGHT = { taken: 21_640, usual: 19_900, covers: 612 };
export const PORT = { taken: 7_480, usual: 5_610, week: [5_300, 5_480, 5_210, 5_700, 5_610, 6_020, 7_480] };
export const MILL = { empty: 23, booked: 88, week: [6, 4, 9, 7, 5, 11, 23] };
export const FISH = { was: 14.2, now: 18.9, week: [14.2, 14.1, 14.6, 15.3, 16.1, 17.4, 18.9] };
export const COOK = { off: "Saturday and Sunday", place: "Garden" };

export const more = pct(NIGHT.taken / NIGHT.usual - 1);
export const portMore = pct(PORT.taken / PORT.usual - 1);
export const said = { taken: money(NIGHT.taken), port: money(PORT.taken), mill: num(MILL.empty), fish: money(FISH.now), was: money(FISH.was) };
/** What the dish leaves at today's price of fish, and what it left in November. */
export const DISH = [{ key: "now", label: "Fish", value: 58, tone: "warning" as const }, { key: "left", label: "What it leaves", value: 42, tone: "neutral" as const }];
