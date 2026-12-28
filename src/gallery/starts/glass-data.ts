import type { RouteMapPoint } from "@/house/figures/route-map";
import { num } from "@/house/format";

/** A bottle bank, and how full its sensor says it is. */
export interface Bank {
  id: string;
  place: string;
  street: string;
  lng: number;
  lat: number;
  /** Share full at the last reading. */
  full: number;
  /** When it overflows at the pace of the last week: "Today, 15:00". */
  over: string;
}

export const BANKS: Bank[] = [
  { id: "b12", place: "Covered market", street: "Placentines St", lng: -5.9897, lat: 37.3936, full: 1.0, over: "Since 6:20" },
  { id: "b31", place: "River bars", street: "Betis St", lng: -6.0011, lat: 37.3829, full: 0.97, over: "Today, 11:00" },
  { id: "b08", place: "Alameda", street: "Hercules Mall", lng: -5.9937, lat: 37.3996, full: 0.94, over: "Today, 15:00" },
  { id: "b22", place: "Bus station", street: "Prado Sq", lng: -5.9859, lat: 37.3806, full: 0.78, over: "Tomorrow" },
  { id: "b17", place: "University", street: "San Fernando St", lng: -5.9912, lat: 37.3812, full: 0.71, over: "Tomorrow" },
  { id: "b40", place: "Stadium", street: "Luis Morales Av", lng: -5.9706, lat: 37.3840, full: 0.42, over: "Friday" },
  { id: "b05", place: "Macarena gate", street: "Resolana St", lng: -5.9893, lat: 37.4027, full: 0.35, over: "Saturday" },
  { id: "b27", place: "Science park", street: "Descartes St", lng: -6.0061, lat: 37.4083, full: 0.22, over: "In 9 days" },
  { id: "b33", place: "South hospital", street: "Manuel Siurot Av", lng: -5.9807, lat: 37.3622, full: 0.18, over: "In 11 days" },
];

const hue = ({ full }: Bank) => (full >= 0.9 ? "amber" : full >= 0.6 ? "teal" : "grey");
export const BANK_POINTS: RouteMapPoint[] = BANKS.map((bank) => ({ id: bank.id, label: bank.place, lng: bank.lng, lat: bank.lat, hue: hue(bank) }));

const list = (from: number, to: number) => BANKS.filter(({ full }) => full >= from && full < to);
export const FULL_TODAY = list(0.9, 9);
export const BANK_GROUPS = [
  { id: "today", label: "Overflow today", rows: FULL_TODAY },
  { id: "next", label: "Can wait until tomorrow", rows: list(0.6, 0.9) },
].map((group) => ({ ...group, rows: group.rows.map(({ id, place, street, full, over }) => ({ id, title: place, description: `${street} · ${over}`, trailing: `${num(Math.round(full * 100))}%` })) }));

/** One lorry takes four banks before it has to unload. */
export const LORRY = { holds: 4, leaves: "9:30" };
