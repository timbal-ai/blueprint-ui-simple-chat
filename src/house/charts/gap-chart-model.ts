export interface ComparisonPair {
  label: string;
  before: number;
  after: number;
}

export function byGap(rows: readonly ComparisonPair[]) {
  return rows.filter(({ before, after }) => Number.isFinite(before) && Number.isFinite(after))
    .map((row) => ({ ...row, gap: Math.abs(row.after - row.before) }))
    .sort((a, b) => b.gap - a.gap);
}
