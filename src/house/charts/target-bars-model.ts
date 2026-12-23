export interface TargetRow {
  label: string;
  actual: number;
  target: number;
  /** Two boundaries separating low, fair and high results. */
  bands: readonly [number, number];
}

export function targetRows(rows: readonly TargetRow[]) {
  return rows.filter(({ actual, target, bands }) => [actual, target, ...bands].every(Number.isFinite))
    .map(({ bands: [a, b], ...row }) => ({ ...row, low: Math.min(a, b), high: Math.max(a, b) }));
}
