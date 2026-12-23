/** Linearly interpolated quartiles; whiskers stop at observations within 1.5 IQR. */
export function boxSummary(values: readonly number[]) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  function quantile(fraction: number) {
    const at = (sorted.length - 1) * fraction;
    const floor = Math.floor(at);
    return sorted[floor] + (sorted[Math.ceil(at)] - sorted[floor]) * (at - floor);
  }
  const q1 = quantile(0.25);
  const q3 = quantile(0.75);
  const fence = (q3 - q1) * 1.5;
  const low = sorted.find((value) => value >= q1 - fence)!;
  const high = sorted.reduce((last, value) => value <= q3 + fence ? value : last, low);
  const outliers = sorted.filter((value) => value < low || value > high);
  return { sorted, q1, median: quantile(0.5), q3, low, high, outliers };
}
