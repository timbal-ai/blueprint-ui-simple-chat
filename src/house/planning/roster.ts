import { daysBetween, num } from "@/house/format";

export interface Worker {
  id: string;
  name: string;
  target: number;
  leave?: readonly string[];
}
/** Site-local hours. Overnight shifts use end > 24. */
export interface Duty {
  id: string;
  label: string;
  date: string;
  start: number;
  end: number;
  worker?: string;
}
export const hours = (list: readonly Duty[]) => list.reduce((n, s) => n + s.end - s.start, 0);
export const range = (start: number, end: number) => `${num(start)}–${num(end)}`;
/** Stack simultaneous vacancies in separate lanes without widening the week. */
export function openLanes(open: readonly Duty[], occupied: readonly string[]) {
  const counts = new Map<string, number>();
  const lanes = new Map<string, string>();
  let prefix = "open:";
  while (occupied.some((id) => id.startsWith(prefix))) prefix += ":";
  for (const duty of open) {
    const index = counts.get(duty.date) ?? 0;
    lanes.set(duty.id, prefix + index);
    counts.set(duty.date, index + 1);
  }
  return { lanes, rows: Array.from({ length: Math.max(1, ...counts.values()) }, (_, i) => prefix + i) };
}
export function staffing(person: Worker, duties: readonly Duty[], minimum: number) {
  const own = duties
    .filter((s) => s.worker === person.id)
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  const gaps = own.slice(1).flatMap((shift, i) => {
    const previous = own[i],
      rest = daysBetween(previous.date, shift.date) * 24 + shift.start - previous.end;
    return rest < minimum ? [{ previous, shift, rest }] : [];
  });
  return { person, own, gaps, left: person.target - hours(own) };
}
export function candidates(people: readonly Worker[], duties: readonly Duty[], duty: Duty, minimum: number) {
  return people
    .filter((p) => !p.leave?.includes(duty.date) && !duties.some((d) => d.worker === p.id && d.date === duty.date))
    .map((p) => staffing(p, [...duties, { ...duty, worker: p.id }], minimum))
    .filter((p) => !p.gaps.some((g) => g.rest < 0))
    .sort((a, b) => a.gaps.length - b.gaps.length || b.left - a.left);
}
export interface Reservation {
  item: string;
  start: number;
  end: number;
  title: string;
  owner: string;
}
export function commonStart(reservations: readonly Reservation[], from: number, to: number, duration: number) {
  for (let h = from; h + duration <= to; h++)
    if (duration > 0 && !reservations.some((r) => r.start < h + duration && r.end > h)) return h;
}
export interface Substitute {
  id: string;
  name: string;
  subjects: readonly string[];
  lessons: readonly { start: number; end: number; label: string }[];
}
export function eligibility(person: Substitute, subject: string, start: number, end: number) {
  const busy = person.lessons.find((l) => l.start < end && l.end > start);
  const qualified = person.subjects.includes(subject);
  return { qualified, busy, eligible: qualified && !busy && start < end };
}
