export interface VisitEntry {
  label: string;
  changes: readonly { label: string; amount: number }[];
}

/** Reconstruct the totals and the breakdown from the same ledger. */
export function visitHistory(opening: number, entries: readonly VisitEntry[], visit: number) {
  let total = opening;
  const moves = new Map<string, number>();
  const values = entries.map(({ changes }, i) => {
    for (const { label, amount } of changes) {
      if (!Number.isFinite(amount)) continue;
      total += amount;
      if (i > visit) moves.set(label, (moves.get(label) ?? 0) + amount);
    }
    return total;
  });
  const base = values[visit];
  return {
    values, delta: base === undefined ? null : total - base,
    moves: base === undefined ? [] : [...moves].filter(([, value]) => value !== 0).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])),
  };
}
