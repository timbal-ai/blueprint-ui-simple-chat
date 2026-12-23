import type { ReactNode } from "react";
import type { RouteMapProps } from "@/house/figures/route-map";
import type { ParcelScan } from "@/house/record/order-tracker";
import { bill, type Coupon, type Item } from "./commerce";

export interface Purchase {
  id: string;
  customer: string;
  address: string;
  origin: string;
  placed: string;
  channel: string;
  payment: string;
  stage: 0 | 1 | 2 | 3 | 4;
  carrier: string;
  tracking?: string;
  eta: string;
  service: string;
  events: (ParcelScan & { kind?: "order" | "payment" | "note" | "delivery" })[];
  items: (Item & { image?: ReactNode; detail?: string })[];
  shipping: number;
  coupon?: Coupon;
  basisPoints: number;
  note?: {
    text: string;
    action: "gift" | "hold";
    active: boolean;
    /** First day on which shipping may resume, YYYY-MM-DD. */
    holdUntil?: string;
    holdWords?: string;
  };
  map?: RouteMapProps;
  labelReady?: boolean;
  held?: boolean;
  refunded?: boolean;
}
export function holdState(row: Pick<Purchase, "held" | "note">, today: string) {
  const note = row.note?.action === "hold" ? row.note : undefined;
  const date = note?.holdUntil;
  const valid =
    date &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date;
  const expired = !!valid && date <= today;
  return { until: valid && !expired ? date : undefined, expired, blocked: !expired && !!(row.held || note?.active) };
}
export function balance(row: Purchase) {
  return bill(row.items, row.shipping, row.coupon, row.basisPoints);
}
export function queue(stage: Purchase["stage"]) {
  return stage < 2 ? "queue" : stage === 4 ? "done" : "sent";
}
export function runningTotals(rows: readonly Purchase[], days: readonly string[]) {
  return days.map((date) =>
    rows
      .filter((r) => r.placed.slice(0, 10) >= days[0] && r.placed.slice(0, 10) <= date)
      .reduce((sum, r) => ({ orders: sum.orders + 1, revenue: sum.revenue + balance(r).total }), { orders: 0, revenue: 0 }),
  );
}
