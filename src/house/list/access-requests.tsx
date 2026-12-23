import { StatusBadge } from "@/house/state/status-badge";
import { useState } from "react";
import { RecordLink } from "@/lib/record-link";
import { words } from "@/house/locale";
import { num, ago } from "@/house/format";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { confirmAction } from "@/house/assistant/actions";
import { toast } from "@/house/controls/toast";
import { Avatar } from "@/stacks/ui/avatar";
import { Blank, CountTabs, PeoplePanel } from "./people-parts";
export interface AccessRequest {
  id: string;
  name: string;
  scope: string;
  at: string;
  from?: string;
  role: string;
  reason: string;
  seat: boolean;
  warning?: string;
  decision?: "approved" | "declined";
  reviewer?: string;
}
export interface AccessRequestsProps {
  /** The applicant's name opens this request; decisions stay separate. */
  rowHref?: (request: AccessRequest) => string;
  /** Leave the title to the page and keep the seat count. */
  page?: boolean;
  /** The decision tab to restore on Back. */
  filters?: { tab: string };
  /** Save a new decision tab in the address. */
  onFiltersChange?: (filters: { tab: string }) => void;
  requests: readonly AccessRequest[];
  used: number;
  seats: number;
  expiresIn: number;
  onDecide: (request: AccessRequest, grant: boolean) => void | Promise<void>;
}
export function AccessRequests({
  rowHref, page, filters, onFiltersChange,
  requests,
  used,
  seats,
  expiresIn,
  onDecide,
}: AccessRequestsProps) {
  const w = words.work.people,
    [own, pick] = useState("pending"),
    tab = filters?.tab ?? own;
  const tabs = (["pending", "approved", "declined"] as const).map((id) => ({
    id,
    label: w[id],
    count: requests.filter((r) => (r.decision ?? "pending") === id).length,
  }));
  const rows = requests.filter((r) => (r.decision ?? "pending") === tab);
  return (
    <PeoplePanel
      page={page}
      primary
      title={w.request}
      subtitle={w.accessHelp}
      end={
        <div className="flex items-center gap-3 text-xs text-ink-secondary">
          <div className="text-right">
            <span className="block text-heading font-medium text-ink">
              {num(tabs[0].count)}{" "}
              <span className="text-body font-normal text-ink-secondary">
                {w.pending}
              </span>
            </span>
            {w.seats} {num(used)}/{num(seats)} · {w.free}{" "}
            {num(Math.max(seats - used, 0))}
          </div>
          <div className="flex h-9 w-28 items-stretch gap-0.5" aria-hidden>
            {Array.from(
              { length: Math.min(24, Math.max(0, seats)) },
              (_, i) => (
                <span
                  key={i}
                  className={
                    i * seats < used * Math.min(24, seats)
                      ? "flex-1 rounded-full bg-ink-secondary"
                      : "flex-1 rounded-full bg-fill"
                  }
                />
              ),
            )}
          </div>
        </div>
      }
    >
      <CountTabs items={tabs} value={tab} change={(tab) => { pick(tab); onFiltersChange?.({ tab }); }} />
      <div className={page ? "space-y-1" : "max-h-96 space-y-1 overflow-y-auto"}>
        {!rows.length && <Blank />}
        {rows.map((r) => (
          <article
            key={r.id}
            className={`flex flex-wrap items-center gap-2 rounded-xl p-3 ${r.warning && !r.decision ? "bg-surface-sunken" : ""}`}
          >
            <div className="flex min-w-48 flex-1 items-start gap-3">
              <Avatar name={r.name} size="sm" />
              <div className="space-y-1.5 text-ink-secondary">
                <p>
                  <span className="text-sm font-medium text-ink">
                    {rowHref ? <RecordLink to={rowHref(r)} className="hover:underline">{r.name}</RecordLink> : r.name}
                  </span>{" "}
                  · {r.scope}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {r.from && (
                    <>
                      <s>{r.from}</s> →
                    </>
                  )}
                  <StatusBadge
                    progress={r.decision === "approved" ? "complete" : "none"}
                  >
                    {r.role}
                  </StatusBadge>
                  {r.decision
                    ? `${w[r.decision]} · ${r.reviewer ?? w.you}`
                    : r.seat
                      ? used >= seats
                        ? w.full
                        : w.paid
                      : w.same}
                  {r.warning && !r.decision && (
                    <StatusBadge tone="warning" emphasis="filled">
                      {r.warning}
                    </StatusBadge>
                  )}
                </div>
                <p className="text-body">“{r.reason}”</p>
              </div>
            </div>
            <div className="ml-auto space-y-1 text-right">
              <p className="text-xs text-ink-secondary">{ago(r.at)}</p>
              {!r.decision && (
                <div className="flex gap-2">
                  {[false, true].map((grant) => {
                    const act = grant ? w.approve : w.deny;
                    return (
                      <ConfirmButton
                        key={act}
                        variant={
                          grant &&
                          r.warning &&
                          r === rows.find((x) => x.warning && !x.decision)
                            ? "primary"
                            : "outline"
                        }
                        act={act}
                        danger={!grant}
                        disabled={grant && r.seat && used >= seats}
                        title={`${act} · ${r.name}`}
                        description={`${r.scope} · ${r.role} · ${w.notify}`}
                        onConfirm={() =>
                          confirmAction(async () => {
                            await onDecide(r, grant);
                            toast.success(grant ? w.approved : w.declined);
                          })
                        }
                      >
                        {r.warning}
                      </ConfirmButton>
                    );
                  })}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
      <footer className="flex flex-wrap justify-between gap-2 border-t border-hairline pt-4 text-xs text-ink-secondary">
        <span>
          {w.expires} · {num(expiresIn)} {w.days}
        </span>
        {w.notify}
      </footer>
    </PeoplePanel>
  );
}
