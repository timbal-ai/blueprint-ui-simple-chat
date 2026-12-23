export interface PaneLayout {
  /** Percentages before folding; a folded pane keeps its previous allocation. */
  sizes: number[];
  folded: number | null;
}
export function paneLayout(raw: unknown, min: readonly number[]): PaneLayout | null {
  if (!raw || typeof raw !== "object" || !("sizes" in raw) || !("folded" in raw)) return null;
  const { sizes, folded } = raw;
  if (
    !Array.isArray(sizes) ||
    sizes.length !== min.length ||
    sizes.some((v, i) => !Number.isFinite(v) || v < min[i]) ||
    Math.abs(sizes.reduce((a, b) => a + b, 0) - 100) > 0.001
  )
    return null;
  if (folded !== null && (typeof folded !== "number" || !Number.isInteger(folded) || folded < 0 || folded >= sizes.length - 1))
    return null;
  return { sizes, folded };
}

export function moveBoundary(sizes: readonly number[], min: readonly number[], index: number, delta: number) {
  const next = [...sizes];
  const total = sizes[index] + sizes[index + 1];
  next[index] = Math.max(min[index], Math.min(total - min[index + 1], sizes[index] + delta));
  next[index + 1] = Math.max(min[index + 1], total - next[index]);
  return next;
}
