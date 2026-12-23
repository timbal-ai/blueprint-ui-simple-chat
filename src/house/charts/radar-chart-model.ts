export interface RadarAxis {
  label: string;
  value: number;
  comparison?: number;
}

export function radarProfile(axes: readonly RadarAxis[], maximum: number) {
  if (axes.length < 3 || axes.length > 8 || !axes.every((axis) => Number.isFinite(axis.value) && axis.value >= 0)) return null;
  const comparison = axes.every((axis) => axis.comparison !== undefined && Number.isFinite(axis.comparison) && axis.comparison >= 0);
  const values = axes.map((axis) => axis.value);
  const other = comparison ? axes.map((axis) => axis.comparison!) : [];
  const max = Math.max(Number.isFinite(maximum) && maximum > 0 ? maximum : 1, ...values, ...other);
  const angle = Math.PI * 2 / axes.length;
  const point = (i: number, radius: number) => ({ x: Math.sin(i * angle) * radius, y: -Math.cos(i * angle) * radius });
  const nearest = (x: number, y: number, width: number, height: number) =>
    (Math.round(Math.atan2(x - width / 2, height / 2 - y) / angle) + axes.length) % axes.length;
  const mean = (scores: number[]) => scores.reduce((total, score) => total + score, 0) / scores.length;
  return { max, comparison, point, nearest, average: mean(values), baseline: comparison ? mean(other) : undefined };
}
