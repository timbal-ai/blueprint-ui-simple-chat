import { history, type HealthDay } from "@/house/reliability/day-series";

export const windowDays = 90;
const minutes = 1440;

export function uptimeWindow(services: readonly { label: string; days: readonly HealthDay[] }[], end: string) {
  let monitored = 0;
  let down = 0;
  const rows = services.map(({ label, days }) => {
    const points = history(days, end, windowDays);
    const byDate = new Map(days.map(day => [day.date, day]));
    let count = 0;
    let outage = 0;
    const readings = points.map(point => {
      const day = byDate.get(point.date);
      if (!day) return { ...point, uptime: null };
      count++;
      const lost = Math.max(0, Math.min(minutes, day.down));
      outage += lost;
      return { ...point, uptime: 1 - lost / minutes };
    });
    monitored += count;
    down += outage;
    return { label, count, readings, uptime: count ? 1 - outage / (count * minutes) : null };
  });
  return { rows, uptime: monitored ? 1 - down / (monitored * minutes) : null };
}
