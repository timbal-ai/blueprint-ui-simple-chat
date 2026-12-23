/** Pack in endpoint order, then push back from the floor to handle a cluster at the bottom. */
export function packLabels(ends: readonly { y: number; height: number }[], floor: number) {
  const sorted = ends.map((end, index) => ({ ...end, index })).sort((a, b) => a.y - b.y);
  const centers: number[] = [];
  let edge = 0;
  for (const { y, index, height } of sorted) {
    centers[index] = Math.max(edge + height / 2, y);
    edge = centers[index] + height / 2;
  }
  edge = floor;
  for (const { index, height } of sorted.reverse()) {
    centers[index] = Math.min(centers[index], edge - height / 2);
    edge = centers[index] - height / 2;
  }
  return centers;
}
