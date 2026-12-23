export interface RankRow {
  label: string;
  value: number;
}

export function rankedRows(rows: readonly RankRow[]) {
  return rows.filter(({ value }) => Number.isFinite(value)).sort((a, b) => b.value - a.value);
}
