import { useState } from "react";
import { LoadError } from "@/house/access/load-error";
import { StatusBadge } from "@/house/state/status-badge";
import { money, num } from "@/house/format";
import { Button } from "@/stacks/ui/button";

const invoices = ["Jo Vale", "Max Luna", "Bo Finn", "Nina Vega", "Rae Chen"].map((name, i) => ({
  name,
  cents: 12800 + i * 2400,
  ref: `IS-${901 + i}`,
  status: i === 2 ? "Due" : "Settled",
}));
const initial = [{ id: "ink-read-46", result: "Timeout", at: "2026-12-18T11:20:00Z", ms: 4800 }];
function Snapshot({ rows }: { rows: typeof invoices }) {
  return (
    <>
      {rows.map((x) => (
        <div key={x.ref} className="flex flex-wrap items-center gap-4 border-t border-hairline py-3">
          <div className="mr-auto">
            <span className="text-sm font-medium text-ink">{x.name}</span>
            <p className="text-xs text-ink-secondary">{x.ref} · Studio subscription · Dec 17</p>
          </div>
          <StatusBadge progress={x.status === "Settled" ? "complete" : "none"}>{x.status}</StatusBadge>
          <span className="tabular-nums">{money(x.cents / 100, true)}</span>
        </div>
      ))}
      <p className="flex justify-between border-t border-hairline pt-3">
        {num(rows.length)} bills<span>{money(rows.reduce((s, x) => s + x.cents, 0) / 100, true)}</span>
      </p>
    </>
  );
}
export default function ErrorSample() {
  const [attempts, set] = useState(initial);
  const [fresh, show] = useState(false);
  if (fresh)
    return (
      <div className="grid gap-3">
        December billing · Current
        <Snapshot rows={invoices} />
        <Button
          variant="outline"
          onClick={() => {
            set(initial);
            show(false);
          }}
        >
          Replay outage
        </Button>
      </div>
    );
  return (
    <LoadError
      title="Studio billing"
      description="December · Inkstone"
      problem="Billing took too long to respond"
      explanation="The request timed out. Retry for current balances or check the last saved figures below."
      service="Ledger · Dublin"
      health="Processing a backlog since 11:05 UTC"
      attempts={attempts}
      snapshot={{ saved: "2026-12-17T21:44:00Z", data: invoices.slice(0, 4) }}
      onRetry={async () => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (attempts.length > 1) show(true);
        else set([...attempts, { id: "ink-read-47", result: "Busy", at: new Date().toISOString(), ms: 500 }]);
      }}
    >
      {(rows) => <Snapshot rows={rows} />}
    </LoadError>
  );
}
