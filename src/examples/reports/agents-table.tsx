import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { formatInteger, formatPercent, formatSeconds, formatUsd } from "@/lib/format";
import type { AgentFilter, Report, Totals } from "@/examples/reports/reports-data";

/**
 * The period in numbers: all agents together, then each one, busiest first.
 * A row is also the filter. Pressing one focuses the chart on that agent;
 * the first row returns to all of them.
 */
export function AgentsTable({
  report,
  selected,
  onSelect,
}: {
  report: Report;
  selected: AgentFilter;
  onSelect: (agent: AgentFilter) => void;
}) {
  // One precision for the whole column: cents only while every amount is small.
  const cents = report.allAgents.cost < 100;
  const rows: { id: AgentFilter; name: string; totals: Totals }[] = [
    { id: "all", name: "All agents", totals: report.allAgents },
    ...report.agents.map((agent) => ({ id: agent.id, name: agent.name, totals: agent })),
  ];

  return (
    <Table aria-label="Agents">
      <TableHeader>
        <TableRow>
          <TableHead>Agent</TableHead>
          <TableHead className="text-right">Runs</TableHead>
          <TableHead className="text-right">Success</TableHead>
          <TableHead className="text-right max-sm:hidden">p95</TableHead>
          <TableHead className="text-right">Cost</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const isSelected = selected === row.id;
          return (
            <TableRow
              key={row.id}
              data-state={isSelected ? "selected" : undefined}
              onClick={() => onSelect(row.id)}
              className="cursor-pointer hover:bg-fill-hover"
            >
              <TableCell>
                {/* The button gives the row a keyboard target; its click bubbles to the row. */}
                <button
                  type="button"
                  aria-pressed={isSelected}
                  className="rounded-sm font-medium text-ink outline-none focus-visible:shadow-(--shadow-focus)"
                >
                  {row.name}
                </button>
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatInteger(row.totals.runs)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatPercent(row.totals.success)}</TableCell>
              <TableCell className="text-right tabular-nums max-sm:hidden">{formatSeconds(row.totals.p95)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatUsd(row.totals.cost, cents)}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
