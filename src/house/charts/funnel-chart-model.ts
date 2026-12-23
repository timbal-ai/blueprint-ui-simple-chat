export interface FunnelStep { label: string; value: number }

export function funnel(steps: readonly FunnelStep[]) {
  const values = steps.map(({ value }) => Number.isFinite(value) ? Math.max(0, value) : 0);
  const peak = Math.max(1, ...values);
  const rows = steps.map(({ label }, i) => {
    const value = values[i];
    const previous = values[i - 1];
    return { label, value, fraction: value / peak, loss: previous ? previous - value : null,
      change: previous ? (value - previous) / previous : null };
  });
  return { rows, conversion: values[0] ? values[values.length - 1] / values[0] : null };
}
