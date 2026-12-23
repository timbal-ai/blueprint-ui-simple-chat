export interface AlertEvent {
  id: string;
  group: string;
  label: string;
  weekly: number;
  mandatory?: boolean;
  bundle?: boolean;
}
export interface DeliveryPreferences {
  channels: Record<string, boolean[]>;
  connected: boolean;
  quiet: boolean;
  from: string;
  until: string;
  weekdays: boolean;
  security: boolean;
  digest: boolean;
  day: number;
  at: string;
  skip: boolean;
}
export function quietHour(hour: number, from: string, until: string) {
  const time = (v: string) => Number(v.slice(0, 2)) + Number(v.slice(3)) / 60;
  const start = time(from),
    end = time(until);
  return start > end ? hour >= start || hour < end : hour >= start && hour < end;
}
export function delivery(events: readonly AlertEvent[], v: DeliveryPreferences, hours: readonly number[]) {
  const enabled = (e: AlertEvent, i: number) => (i === 0 && e.mandatory) || (!!v.channels[e.id]?.[i] && (i !== 2 || v.connected));
  const bundled = events.filter((e) => v.digest && e.bundle && enabled(e, 0));
  const count = bundled.reduce((a, e) => a + e.weekly, 0);
  const totals = [0, 1, 2].map((i) => events.reduce((a, e) => a + (enabled(e, i) && !(i === 0 && bundled.includes(e)) ? e.weekly : 0), 0));
  if (count >= (v.skip ? 5 : 1)) totals[0]++;
  const waiting = events.reduce(
    (a, e) => a + (v.security && e.mandatory ? 0 : (Number(enabled(e, 1)) + Number(enabled(e, 2))) * e.weekly),
    0,
  );
  const volume = hours.reduce((a, n) => a + n, 0),
    quiet = hours.reduce((a, n, i) => a + (quietHour(i, v.from, v.until) ? n : 0), 0);
  return {
    enabled,
    bundled,
    count,
    totals,
    held: v.quiet && volume ? Math.round(((waiting * quiet) / volume) * (v.weekdays ? 5 / 7 : 1)) : 0,
  };
}
