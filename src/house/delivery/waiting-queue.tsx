import { RecordLink } from "@/lib/record-link";
import { StatusBadge } from "@/house/state/status-badge";
import { Inbox } from "@/house/icons";
import { useState } from "react";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Bullet, Columns, Frame } from "./frame";
import { dateTime, minutes, num } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { waiting, type Timed } from "./model";

export interface WaitingQueueProps {
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Open each request on its own page instead of its supplied link. */
  rowHref?: (row: WaitingQueueProps["items"][number]) => string;
  label: string;
  items: readonly (Timed & { detail: string; href?: string; author?: string; review?: string })[];
  now: string;
  targetMinutes: number;
  pace?: { label: string; value: string; history: readonly number[] };
  personal?: string;
  className?: string;
}

export function WaitingQueue({ page, rowHref, label, items, now, targetMinutes, pace, personal, className }: WaitingQueueProps) {
  const say = words.work.delivery.queue;
  const rows = waiting(items, now, targetMinutes);
  const [open, setOpen] = useState(false);
  const first = rows[0]?.item;
  const report = words.work.delivery.report;
  return (
    <Frame page={page}
      mark={<Inbox />}
      title={label}
      className={className}
      line={`${say.target} · ${minutes(targetMinutes)}`}
      state={<StatusBadge>{num(rows.length)}</StatusBadge>}
    >
      {" "}
      {!items.length && <PanelEmpty>{say.empty}</PanelEmpty>}
      <ol>
        {rows.map(({ item, age, late }) => {
          const safeLink = safeHref(item.href);
          return (
            <li
              key={item.id}
              className={`grid items-center gap-x-6 gap-y-1 rounded-xl p-2 @lg:grid-cols-2 ${late ? "bg-surface-sunken" : ""}`}
            >
              <div className="flex items-center gap-3">
                {item.author && <Avatar name={item.author} size="sm" />}
                <div>
                  {rowHref ? (
                    <RecordLink className="inline-flex min-h-11 items-center text-sm font-medium hover:underline" to={rowHref(item)}>{item.label}</RecordLink>
                  ) : safeLink ? (
                    <a className="inline-flex min-h-11 items-center text-sm font-medium hover:underline" href={safeLink}>
                      {item.label}
                    </a>
                  ) : (
                    <p className="text-sm font-medium">{item.label}</p>
                  )}
                  <p className="text-xs text-ink-secondary">
                    #{item.id} · {item.author && `${item.author} · `}
                    {item.detail}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 items-center gap-2 @lg:grid-cols-2">
                <Bullet late={late} value={targetMinutes > 0 ? Math.min(1, age / targetMinutes) : Number(late)} />
                <div className="col-span-2 text-right @lg:col-span-1">
                  <p className={late ? "text-(--tone-warning-fg)" : undefined}>
                    {late ? (
                      <StatusBadge tone="warning">
                        {say.late} · {minutes(age)}
                      </StatusBadge>
                    ) : (
                      minutes(age)
                    )}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    {report.since} {dateTime(item.at)}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {pace && (
        <footer className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-hairline py-3">
          <div>
            <p className="text-xs text-ink-secondary">{pace.label}</p>
            {pace.value}
          </div>
          <div className="w-20">
            <Columns values={pace.history} />
          </div>
        </footer>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {first?.review && (
          <Button variant="primary" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            {report.review} #{first.id}
          </Button>
        )}
        <span className="text-xs text-ink-secondary">{personal}</span>
      </div>
      {open && first?.review && <p className="mt-3 rounded-xl bg-surface-sunken p-3">{first.review}</p>}
    </Frame>
  );
}
