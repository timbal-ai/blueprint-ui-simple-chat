import { GrowthAnalytics } from "@/house/usage/growth-analytics";
import { addDays, dayMonth, money } from "@/house/format";

const periods = [30, 60, 90].map((days) => {
  const dates = Array.from({ length: days }, (_, i) => dayMonth(addDays("2026-09-30", 1 - days + i)));
  const sources = ["Search", "Bookmarks", "Newsletter", "Partners", "Social", "Events"].map((label, j) => {
    const visits = dates.map((_, i) =>
      Math.round(
        (1140 - j * 176) *
          (1 + 0.13 * Math.cos(i * 0.5 + j) + 0.08 * Math.sin(i * i + j) + 0.7 * Math.exp(-((i - days * 0.62) ** 2) / 10)),
      ),
    );
    return { label, visits, joins: Math.round(visits.reduce((a, b) => a + b, 0) * [0.045, 0.051, 0.077, 0.029, 0.036, 0.061][j]) };
  });
  const visits = sources.flatMap((s) => s.visits).reduce((a, b) => a + b, 0),
    joins = sources.reduce((a, b) => a + b.joins, 0);
  const steps = ["Joined", "Connected", "Published", "Subscribed"].map((label, i) => ({
    label,
    value: Math.round(joins * [1, 0.84, 0.61, 0.219][i]),
  }));
  const metrics = [visits, joins, steps[3].value, steps[3].value * 4200].map((value, i) => ({
    label: ["Unique visits", "Registrations", "Subscriptions", "Added monthly sales"][i],
    value,
    prior: Math.round(value * [0.88, 0.79, 0.81, 0.74][i]),
    format: i === 3 ? (n: number) => money(n / 100) : undefined,
  }));
  const pages = ["Welcome", "Examples", "Plans", "Integrations", "Changelog"].map((label, j) => {
    let n = 0;
    return { label, cumulative: dates.map((_, i) => (n += Math.round((980 - j * 145) * (1 + 0.74 * Math.cos(i * 0.32 + j * 2))))) };
  });
  return { label: `${days}d`, dates, sources, steps, metrics, pages };
});
export default function Sample() {
  return <GrowthAnalytics label="Audience growth" subtitle="Trellis Studio · trellis.example" periods={periods} />;
}
