import { daysBetween, LOCALE } from "@/house/format";

export interface TripStop {
  place: string;
  /** Absolute ISO instant (Z or numeric offset) and IANA zone. */
  at: string;
  zone: string;
}
export interface TripLeg {
  id: string;
  label: string;
  kind: "flight" | "train" | "hotel" | "car";
  status: "confirmed" | "pending" | "changed" | "cancelled";
  from: TripStop;
  to: TripStop;
}

export function localStop({ at, zone }: TripStop) {
  const instant = Date.parse(at);
  if (!Number.isFinite(instant) || !/(Z|[+-]\d\d:\d\d)$/i.test(at) || !zone) return null;
  try {
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
      instant,
    );
    const clock = new Intl.DateTimeFormat(LOCALE, {
      timeZone: zone,
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(instant);
    return { date, clock, instant };
  } catch {
    return null;
  }
}
export function tripTimes(leg: TripLeg) {
  const from = localStop(leg.from),
    to = localStop(leg.to);
  if (!from || !to || from.instant >= to.instant) return null;
  return { from, to, days: daysBetween(from.date, to.date), duration: Math.round((to.instant - from.instant) / 60000) };
}
const transport = (leg: TripLeg) => leg.status !== "cancelled" && (leg.kind === "flight" || leg.kind === "train");
export function connection(before: TripLeg | undefined, after: TripLeg) {
  if (!before || !transport(before) || !transport(after)) return null;
  const first = tripTimes(before),
    next = tripTimes(after);
  if (!first || !next) return null;
  const gap = next.from.instant - first.to.instant;
  if (gap <= 0) return "conflict";
  if (before.to.place !== after.from.place) return "mismatch";
  return Math.round(gap / 60000);
}
