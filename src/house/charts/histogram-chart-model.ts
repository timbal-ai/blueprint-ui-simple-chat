/** Left-inclusive intervals aligned to zero, with bounded tails for extreme values. */
export function intervals(values: readonly number[], width: number) {
  if (!Number.isFinite(width) || width <= 0) return [];
  const groups = new Map<number, number[]>();
  let first = 0;
  let last = -1;
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    const index = Math.min(99, Math.max(-100, Math.floor(Number((value / width).toPrecision(14)))));
    first = Math.min(first, index);
    last = Math.max(last, index);
    const group = groups.get(index) ?? [];
    group.push(value);
    groups.set(index, group);
  }
  return Array.from({ length: last - first + 1 }, (_, offset) => {
    const index = first + offset;
    return {
      low: index === -100 ? -Infinity : index * width,
      high: index === 99 ? Infinity : (index + 1) * width,
      values: groups.get(index) ?? [],
    };
  });
}
