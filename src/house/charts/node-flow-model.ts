export interface FlowNode {
  label: string;
  /** Positive into the hub, negative away from it. */
  amount: number;
}

export function flowBalance(nodes: readonly FlowNode[]) {
  let incoming = 0, outgoing = 0;
  for (const node of nodes) {
    if (node.amount > 0) incoming += node.amount;
    else outgoing -= node.amount;
  }
  return { incoming, outgoing, peak: Math.max(0, ...nodes.map(node => Math.abs(node.amount))) };
}
