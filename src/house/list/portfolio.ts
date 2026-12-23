export interface Subscription {
  id: string;
  name: string;
  owner: string;
  plan: string;
  used: number;
  seats: number;
  status: string;
  progress?: "none" | "partial" | "complete";
  lastVisit: string;
  monthly: number;
  arrears: number;
}
/** Money is in minor units, including opportunity amounts. */
export interface Renewal extends Pick<Subscription, "id" | "name" | "owner" | "plan" | "used" | "seats"> {
  annual: number;
  growth: number;
  renewal: string;
  health: string;
  history: number[];
  weekly: number;
  notes: string;
  contacts: { name: string; role: string; title: string; touched: string }[];
  deals: { name: string; cents: number; stage: string; progress: number; close: string }[];
}
export function subscriptionTotals(rows: Subscription[]) {
  return rows.reduce(
    (sum, r) => ({
      monthly: sum.monthly + r.monthly,
      used: sum.used + r.used,
      seats: sum.seats + r.seats,
      arrears: sum.arrears + r.arrears,
      late: sum.late + Number(r.arrears > 0),
    }),
    { monthly: 0, used: 0, seats: 0, arrears: 0, late: 0 },
  );
}

export function moveColumn(order: string[], id: string, to: string) {
  const start = order.indexOf(id),
    end = order.indexOf(to);
  if (start <= 0 || end <= 0 || start === end) return order;
  const next = order.slice();
  next.splice(start, 1);
  next.splice(end, 0, id);
  return next;
}
