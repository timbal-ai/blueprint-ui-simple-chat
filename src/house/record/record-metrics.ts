import { daysBetween } from "@/house/format";

export interface Review {
  id: string;
  author: string;
  date: string;
  stars: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  verified?: boolean;
  helpful: number;
  voted?: boolean;
}

export function summarizeReviews(reviews: readonly Review[]) {
  const counts = [0, 0, 0, 0, 0];
  let total = 0;
  for (const { stars } of reviews) {
    counts[stars - 1]++;
    total += stars;
  }
  return { average: reviews.length ? total / reviews.length : 0, counts };
}

export interface WorkDay {
  scope: number;
  inProgress: number;
  completed: number;
}

export function cycleProgress(start: string, end: string, today: string, history: readonly WorkDay[]) {
  const duration = Math.max(0, daysBetween(start, end));
  const elapsed = daysBetween(start, today);
  const index = Math.min(duration, elapsed, history.length - 1);
  const days = history.slice(0, Math.max(0, index + 1));
  const last = days[index];
  const left = duration - elapsed;
  const status = elapsed < 0 ? "upcoming" : last?.scope > 0 && last.completed >= last.scope ? "done" : left < 0 ? "late" : "left";
  return { days, duration, index, status, left, last } as const;
}

export interface AutomationTask {
  label: string;
  /** Whole percent of the hours recovered once fully adopted. */
  percent: number;
  rampWeeks: number;
}

/** Sum a linear ramp followed by full weeks; round once, in minor units. */
export function estimate(task: AutomationTask, people: number, hours: number, rate: number) {
  const ramp = Math.max(1, Math.min(52, Math.round(task.rampWeeks)));
  const percent = Math.max(0, Math.min(100, Math.round(task.percent)));
  const weeklyHundredths = people * hours * percent;
  // The first ramp weeks sum to (ramp + 1) / 2 full weeks.
  const annualUnits = weeklyHundredths * (105 - ramp);
  const total = Number((BigInt(annualUnits) * BigInt(rate) + 100n) / 200n);
  return {
    weekly: weeklyHundredths / 100, annual: annualUnits / 200, total, ramp, percent,
    weeks: Array.from({ length: 52 }, (_, i) => Math.min(1, (i + 1) / ramp) * weeklyHundredths / 100),
  };
}

export function divider(value: number, snap = false) {
  return snap && Math.abs(value - 50) <= 2 ? 50 : Math.min(100, Math.max(0, Math.round(value)));
}

export function slideStops(offsets: number[], limit: number) {
  return [...new Set(offsets.map(x => Math.min(limit, Math.max(0, Math.round(x)))))];
}
