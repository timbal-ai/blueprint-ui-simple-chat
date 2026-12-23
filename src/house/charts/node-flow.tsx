import { words } from "@/house/locale";
import { ChartCard, ChartKey } from "./chart-card";
import { chartColor } from "./chart-math";
import { flowBalance, type FlowNode } from "./node-flow-model";
import { useStateMarks } from "./use-mark-reader";

export type { FlowNode } from "./node-flow-model";
export interface NodeFlowProps {
  title: string;
  note?: string;
  hub: string;
  nodes: readonly FlowNode[];
  format: (n: number) => string;
}

/** Fixed endpoints: when the direction reverses only the arrow changes. */
export function NodeFlow({ title, note, hub, nodes, format }: NodeFlowProps) {
  const t = words.work.charts;
  const { incoming, outgoing, peak } = flowBalance(nodes);
  const route = ({ label, amount }: FlowNode) => !amount ? `${label} · ${t.flow.idle}` :
    amount > 0 ? t.flow.route(label, hub) : t.flow.route(hub, label);
  const { at, reader, mark } = useStateMarks(title, nodes.length, i => `${route(nodes[i])}: ${format(Math.abs(nodes[i].amount))}`);
  const selected = at === null ? null : nodes[at];
  return (
    <ChartCard title={title} note={note}
      figure={nodes.length ? format(selected ? Math.abs(selected.amount) : incoming - outgoing) : t.missing}
      caption={selected ? route(selected) : nodes.length ? `${hub} · ${t.flow.net}` : null}
      legend={nodes.length ? <ChartKey items={[
        { label: t.flow.incoming, color: chartColor(0), value: format(incoming) },
        { label: t.flow.outgoing, color: chartColor(1), value: format(outgoing) },
      ]} /> : null}>
      {nodes.length > 0 && (
        <div {...reader} className="chart-reader grid touch-pan-y grid-cols-3 items-center rounded-lg tabular-nums wrap-anywhere">
          <div className="rounded-xl border border-hairline bg-surface-sunken px-2 py-5 text-center font-medium">{hub}</div>
          <div className="col-span-2">
            {nodes.map(({ label, amount }, i) => {
              const color = chartColor(amount > 0 ? 0 : amount ? 1 : 3);
              const width = 1 + 3 * Math.abs(amount) / (peak || 1);
              return (
                <div key={label} {...mark(i)} className="chart-fade relative grid grid-cols-2 items-center py-2">
                  {nodes.length > 1 && <i className="absolute left-0 w-px bg-ink-tertiary" style={{ top: i ? 0 : "50%", bottom: i === nodes.length - 1 ? "50%" : 0 }} />}
                  <div className="chart-widen relative">
                    <div style={{ borderTop: `${width}px ${amount ? "solid" : "dashed"} ${color}` }} />
                    {amount !== 0 && <svg aria-hidden viewBox="0 0 12 12" className="absolute top-1/2 left-1/2 size-4 -translate-1/2 bg-card" style={{ rotate: amount > 0 ? "180deg" : undefined }}>
                      <path d="M3 1L9 6L3 11" stroke={color} strokeWidth={2} fill="none" />
                    </svg>}
                  </div>
                  <div className="rounded-xl border border-hairline p-2 text-center @md:p-3">
                    <p className="text-xs text-ink-secondary">{label}</p>
                    <p className="font-medium">{format(Math.abs(amount))}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ChartCard>
  );
}
