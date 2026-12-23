import { ChartCard } from "@/house/charts/chart-card";
import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { minutes, num, pct } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { rankedCosts, type RetryCost } from "./model";

export type { RetryCost } from "./model";
export interface RetryCostsProps {
  label: string;
  items: readonly RetryCost[];
  pauseLabel: string;
  onPause: (id: string, paused: boolean) => void | Promise<void>;
  className?: string;
}

export function RetryCosts({ label, items, pauseLabel, onPause, className }: RetryCostsProps) {
  const say = words.work.delivery.retries;
  const rows = rankedCosts(items);
  const [busy, setBusy] = useState<string>();
  async function toggle(row: RetryCost, undo = false) {
    setBusy(row.id);
    try {
      await onPause(row.id, !row.paused);
      if (!undo) toast.success(`${row.label} · ${row.paused ? say.restore : say.paused}`, {
        action: { label: words.confirm.undo, onClick: () => void toggle({ ...row, paused: !row.paused }, true) },
      });
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(undefined);
    }
  }
  return (
    <ChartCard title={label} className={className}
      figure={rows.length ? minutes(rows.reduce((total, row) => total + row.minutes, 0)) : undefined} caption={say.cost}>
      {!rows.length && <PanelEmpty>{say.empty}</PanelEmpty>}
      <ul className="divide-y divide-hairline">
        {rows.map(row => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0 basis-full @lg:flex-1">
              <p className="font-medium">{row.label}</p>
              <p className="text-xs text-ink-secondary">{say.retries} {num(row.retries)} · {say.cost} {minutes(row.minutes)}</p>
            </div>
            <div className="w-full @lg:w-40">
              <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs text-ink-secondary">{num(row.recovered)} / {num(row.runs)}</span>
              <span className="font-medium">{pct(row.rate)}</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-fill">
                <div className="chart-widen h-full rounded-full bg-brand" style={{ width: `${100 * row.rate}%` }} />
              </div>
            </div>
            <Button className="min-h-11 @lg:w-28" variant="outline" size="sm" loading={busy === row.id} disabled={!!busy} onClick={() => void toggle(row)}>
              {row.paused ? say.restore : pauseLabel}
            </Button>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
