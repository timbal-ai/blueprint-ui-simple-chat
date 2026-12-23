import { RecordLink } from "@/lib/record-link";
import { StatusBadge } from "@/house/state/status-badge";
import { Refresh } from "@/house/icons";
import { Frame } from "./frame";
import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { minutes, num, dayMonth } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { rankedCosts, type RetryCost } from "./model";

export type { RetryCost } from "./model";
export interface RetryCostsProps {
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Open the test without pausing retries. */
  rowHref?: (row: RetryCost) => string;
  label: string;
  items: readonly RetryCost[];
  context?: string;
  pauseLabel: string;
  onPause: (id: string, paused: boolean) => void | Promise<void>;
  className?: string;
}

export function RetryCosts({ page, rowHref, label, items, context, pauseLabel, onPause, className }: RetryCostsProps) {
  const say = words.work.delivery.retries;
  const rows = rankedCosts(items);
  const [busy, setBusy] = useState<string>();
  async function toggle(row: RetryCost, undo = false) {
    setBusy(row.id);
    try {
      await onPause(row.id, !row.paused);
      if (!undo)
        toast.success(`${row.label} · ${row.paused ? say.restore : say.paused}`, {
          action: { label: words.confirm.undo, onClick: () => void toggle({ ...row, paused: !row.paused }, true) },
        });
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(undefined);
    }
  }
  const report = words.work.delivery.report;

  return (
    <Frame page={page}
      mark={<Refresh />}
      title={label}
      className={className}
      line={context}
      aside={
        rows.length ? (
          <span className="text-body text-ink-secondary">
            {say.retries} ·{" "}
            <strong className="text-figure font-medium text-ink">{num(rows.reduce((n, r) => n + r.retries, 0))}</strong> ·{" "}
            {minutes(rows.reduce((n, r) => n + r.minutes, 0))}
          </span>
        ) : null
      }
    >
      {" "}
      {!rows.length ? (
        <PanelEmpty>{say.empty}</PanelEmpty>
      ) : (
        <>
          <div className="hidden items-center gap-3 text-right text-xs text-ink-secondary @2xl:flex">
            <span className="flex-1 text-left">{report.test}</span>
            <span className="w-24 text-left">{report.team}</span>
            <span className="w-20">{report.rate}</span>
            <span className="w-16">{say.retries}</span>
            <span className="w-24">{report.last}</span>
            <span className="w-28" />
          </div>
          <ul>
            {rows.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-right">
                <div className="w-full text-left @2xl:flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    {rowHref ? <RecordLink to={rowHref(row)} className="hover:underline">{row.label}</RecordLink> : row.label} {row.paused && <StatusBadge>{say.paused}</StatusBadge>}
                  </p>{" "}
                  <p className="text-xs text-ink-secondary">
                    {row.file} · {num(row.recovered)}/{num(row.runs)} · {minutes(row.minutes)}
                  </p>
                </div>
                <span className="text-left text-xs text-ink-secondary @2xl:w-24">{row.team}</span>
                <span className="font-medium @2xl:w-20">{num(row.rate * 100, 1)}%</span>
                <span className="@2xl:w-16">
                  <span className="text-xs @2xl:hidden">{say.retries} </span>
                  {num(row.retries)}
                </span>
                <span className="@2xl:w-24">{row.last && dayMonth(row.last)}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-28 text-ink-secondary hover:text-ink"
                  loading={busy === row.id}
                  disabled={!!busy}
                  aria-label={`${row.paused ? say.restore : pauseLabel}: ${row.label}`}
                  onClick={() => void toggle(row)}
                >
                  {row.paused ? say.restore : pauseLabel}
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Frame>
  );
}
