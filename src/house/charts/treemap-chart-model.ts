import { pct } from "@/house/format";
import { chartColor } from "./chart-math";
import { positive, type Share } from "./share-model";

export type Branch = Share | { label: string; children: readonly Share[] };

/** Groups derive their area from their children; both levels read as shares of the entire map. */
export function treeRows(items: readonly Branch[], format: (value: number) => string) {
  const roots = items.map(item => {
    const children = "children" in item ? item.children : [];
    const value = "value" in item ? positive(item.value) : children.reduce((sum, child) => sum + positive(child.value), 0);
    return { label: item.label, value, children };
  }).sort((a, b) => b.value - a.value);
  const total = roots.reduce((sum, root) => sum + root.value, 0);
  const rows = roots.flatMap(({ label, value, children }, group) =>
    [{ label, value }, ...children].map((item, index) => ({
      group, root: index === 0, name: item.label, label: index ? `${label} · ${item.label}` : label,
      value: positive(item.value), color: chartColor(group), amount: format(positive(item.value)),
      percent: pct(total ? positive(item.value) / total : 0),
    })),
  ).map((row, index) => ({ ...row, index }));
  return { rows, total };
}

/** Add to a strip along the shorter edge while the worst aspect ratio improves. */
export function squarify(items: readonly { index: number; value: number }[], width: number, height: number) {
  const sorted = items.filter(item => positive(item.value)).sort((a, b) => b.value - a.value);
  let remaining = sorted.reduce((sum, item) => sum + item.value, 0);
  const tiles: { index: number; x: number; y: number; width: number; height: number }[] = [];
  let x = 0, y = 0, start = 0;
  while (start < sorted.length && width > 0 && height > 0 && remaining > 0) {
    const vertical = width >= height;
    const side = Math.min(width, height);
    const factor = (width * height) / remaining;
    const largest = sorted[start]!.value * factor;
    let end = start, sum = 0, worst = Infinity;
    while (end < sorted.length) {
      const next = sorted[end]!.value;
      const thickness = (sum + next) * factor / side;
      const score = Math.max(largest / thickness ** 2, thickness ** 2 / (next * factor));
      if (score > worst) break;
      sum += next;
      worst = score;
      end++;
    }
    const thickness = Math.min(Math.max(width, height), sum * factor / side);
    let offset = 0;
    for (; start < end; start++) {
      const item = sorted[start]!;
      const length = side * item.value / sum;
      tiles.push(vertical
        ? { index: item.index, x, y: y + offset, width: thickness, height: length }
        : { index: item.index, x: x + offset, y, width: length, height: thickness });
      offset += length;
    }
    remaining -= sum;
    if (vertical) { x += thickness; width -= thickness; }
    else { y += thickness; height -= thickness; }
  }
  return tiles;
}
