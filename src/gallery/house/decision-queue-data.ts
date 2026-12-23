import type { DecisionItem } from "@/house/record/decision-queue-model";

export interface Request extends DecisionItem {
  kind: "leave" | "advance";
  depot: string;
  from?: string;
  to?: string;
  days?: number;
  amount?: number;
  /** Who else at the depot is away on those days. */
  awayToo: { name: string; dates: string }[];
  /** People on the depot's rota those days, and the fewest it may drop to. */
  onRota: number;
  minimum: number;
  /** Days of leave left this year, before this one. */
  left?: number;
}

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
const dayFromNow = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

export const REQUESTS: Request[] = [
  {
    id: "R-311",
    kind: "leave",
    who: "Marta Pons",
    title: "Holidays, 28 Dec – 2 Jan",
    detail: "5 working days · North depot",
    since: hoursAgo(76),
    due: dayFromNow(-1),
    depot: "North depot",
    from: "2026-12-28",
    to: "2027-01-02",
    days: 5,
    awayToo: [
      { name: "Iker Sala", dates: "28–31 Dec" },
      { name: "Nuria Bel", dates: "29 Dec – 2 Jan" },
    ],
    onRota: 8,
    minimum: 6,
    left: 9,
  },
  {
    id: "R-314",
    kind: "advance",
    who: "Omar Kadi",
    title: "Advance on December pay",
    detail: "Port depot",
    since: hoursAgo(30),
    depot: "Port depot",
    amount: 600,
    awayToo: [],
    onRota: 7,
    minimum: 5,
  },
  {
    id: "R-316",
    kind: "leave",
    who: "Lucía Nadal",
    title: "Personal day, 8 Jan",
    detail: "1 working day · Port depot",
    since: hoursAgo(20),
    depot: "Port depot",
    from: "2027-01-08",
    to: "2027-01-08",
    days: 1,
    awayToo: [],
    onRota: 7,
    minimum: 5,
    left: 14,
  },
  {
    id: "R-317",
    kind: "leave",
    who: "Hugo Lara",
    title: "Holidays, 4–8 Jan",
    detail: "5 working days · North depot",
    since: hoursAgo(5),
    depot: "North depot",
    from: "2027-01-04",
    to: "2027-01-08",
    days: 5,
    awayToo: [{ name: "Sara Vidal", dates: "7–8 Jan" }],
    onRota: 8,
    minimum: 6,
    left: 11,
  },
  {
    id: "R-305",
    kind: "leave",
    who: "Clara Duran",
    title: "Holidays, 22–24 Dec",
    detail: "3 working days · Port depot",
    since: hoursAgo(190),
    decided: "approve",
    depot: "Port depot",
    from: "2026-12-22",
    to: "2026-12-24",
    days: 3,
    awayToo: [],
    onRota: 7,
    minimum: 5,
    left: 6,
  },
  {
    id: "R-302",
    kind: "leave",
    who: "Raúl Tena",
    title: "Holidays, 24–31 Dec",
    detail: "5 working days · North depot",
    since: hoursAgo(240),
    decided: "refuse",
    depot: "North depot",
    from: "2026-12-24",
    to: "2026-12-31",
    days: 5,
    awayToo: [{ name: "Iker Sala", dates: "28–31 Dec" }],
    onRota: 8,
    minimum: 6,
    left: 3,
  },
];
