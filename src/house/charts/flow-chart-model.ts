export interface FlowPath { source: string; outcome: string; value: number }

/** Allocate equal thickness at both ends. Keep label space outside even the thinnest channel. */
export function flowLayout(paths: readonly FlowPath[], labelWidth: number) {
  const clean = paths.map(path => ({ ...path, value: Number.isFinite(path.value) ? Math.max(0, path.value) : 0 }));
  const total = clean.reduce((sum, path) => sum + path.value, 0);
  const side = (key: "source" | "outcome") => {
    const groups = new Map<string, number[]>();
    clean.forEach((path, index) => {
      const indices = groups.get(path[key]) ?? [];
      indices.push(index);
      groups.set(path[key], indices);
    });
    return [...groups].map(([label, indices]) => {
      const value = indices.reduce((sum, i) => sum + clean[i].value, 0);
      const size = 176 * value / (total || 1);
      const lines = Math.ceil(label.length / Math.max(1, Math.floor(labelWidth / 9)));
      return { label, indices, value, size, slot: Math.max(size, 22 + lines * 20) };
    });
  };
  const left = side("source");
  const right = side("outcome");
  const extent = (nodes: typeof left) => nodes.reduce((sum, node) => sum + node.slot + 14, -14);
  const height = Math.max(180, extent(left), extent(right));
  function position(nodes: typeof left, opposite: typeof left) {
    const centers: number[] = [];
    const order = new Map(opposite.flatMap((node, rank) => node.indices.map(i => [i, rank] as const)));
    const extra = (height - extent(nodes)) / nodes.length;
    let top = extra / 2;
    const labels = nodes.map(node => {
      const y = top + node.slot / 2;
      top += node.slot + extra + 14;
      let cursor = y - node.size / 2;
      node.indices.sort((a, b) => order.get(a)! - order.get(b)!).forEach(i => {
        const size = clean[i].value * 176 / (total || 1);
        centers[i] = cursor + size / 2;
        cursor += size;
      });
      return { ...node, y };
    });
    return { labels, centers };
  }
  const sources = position(left, right);
  const outcomes = position(right, left);
  const links = clean.map((path, i) => ({
    ...path, index: i, from: sources.centers[i], to: outcomes.centers[i], size: path.value * 176 / (total || 1),
  }));
  return { height, total, links, sources: sources.labels, outcomes: outcomes.labels };
}
