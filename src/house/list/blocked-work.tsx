import { useState } from "react";

import { useAction } from "@/house/assistant/actions";
import { dateTime, dayMonth, num, stretch } from "@/house/format";
import { Pause } from "@/house/icons";
import { BlockHeader } from "@/house/layout/block-header";
import { words } from "@/house/locale";
import { StatusBadge } from "@/house/state/status-badge";
import { RecordLink } from "@/lib/record-link";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { byReason, stoppedRows, type StoppedRow, type StoppedWork, type StopReason } from "./blocked-work-model";

export type { StoppedWork, StopReason } from "./blocked-work-model";

export interface BlockedWorkProps<T extends StoppedWork = StoppedWork> {
  label: string;
  items: readonly T[];
  reasons: readonly StopReason[];
  /** The instant the ages are read at, ISO. */
  now: string;
  /** Do the item's `next`: call, order, reassign. Then give it `chased`, and it leaves the list of what needs someone. */
  onNext?: (item: T) => void | Promise<void>;
  /** Puts it back, offered as Undo. Leave it out for an act that cannot be undone, which asks first (R12). */
  onUndo?: (item: T) => void | Promise<void>;
  /** Each item's own page. */
  rowHref?: (item: T) => string;
  /** The queue is the screen: the page's header names it. */
  page?: boolean;
  /** The reason it is narrowed to, "" for all; give both to keep it in the address. */
  reason?: string;
  onReasonChange?: (reason: string) => void;
  className?: string;
}

/**
 * Work that has stopped: what, why, since when, and the act that gets it
 * moving. The longest stopped leads, whatever it was created; a reason with
 * its own limit says when it has been too long; what someone already chased
 * waits apart, with when to look again.
 */
export function BlockedWork<T extends StoppedWork>({
  label, items, reasons, now, onNext, onUndo, rowHref, page, reason, onReasonChange, className,
}: BlockedWorkProps<T>) {
  const say = words.work.delivery.stopped;
  const [own, keep] = useState("");
  const { busy, run } = useAction();
  const { open, chased } = stoppedRows(items, reasons, now);
  const groups = byReason(open, reasons);
  const asked = reason ?? own;
  const only = groups.some((group) => group.id === asked) ? asked : "";
  const shown = open.filter((row) => !only || row.item.reason === only);
  const name = (id: string) => reasons.find((item) => item.id === id)?.label ?? id;

  const title = (item: T) =>
    rowHref ? (
      <RecordLink to={rowHref(item)} className="text-sm font-medium text-ink hover:underline max-sm:inline-flex max-sm:min-h-11 max-sm:items-center">
        {item.title}
      </RecordLink>
    ) : (
      <p className="text-sm font-medium text-ink">{item.title}</p>
    );

  const row = ({ item, minutes, late, limit }: StoppedRow<T>, index: number) => (
    <li key={item.id} className="flex flex-wrap items-start gap-x-4 gap-y-3 border-t border-hairline py-4 first:border-t-0 first:pt-0 last:pb-0">
      <div className="w-20 shrink-0">
        <p data-tone={late ? "warning" : undefined} className={cn("text-figure font-medium tabular-nums", late ? "text-tone-fg" : "text-ink")}>
          {stretch(minutes)}
        </p>
        <p className="text-xs text-ink-secondary">
          <time dateTime={item.since}>{dayMonth(item.since)}</time>
        </p>
      </div>
      <div className="min-w-0 grow basis-52 space-y-1">
        {title(item)}
        <p className="text-body text-ink">{item.why}</p>
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-ink-secondary">
          {[name(item.reason), item.waitsOn && `${say.waits} ${item.waitsOn}`, item.stake].filter(Boolean).join(" · ")}
          {late && limit !== undefined && <StatusBadge tone="warning">{say.past(stretch(limit))}</StatusBadge>}
        </p>
      </div>
      {(item.owner || (item.next && onNext)) && (
        <div className="flex min-w-0 items-center gap-3 max-sm:w-full max-sm:flex-wrap max-sm:justify-between">
          {item.owner && (
            <span className="flex min-w-0 items-center gap-2 text-xs text-ink-secondary">
              <Avatar name={item.owner} size="xs" />
              <span>{item.owner}</span>
            </span>
          )}
          {item.next && onNext && (
            <Button
              size="sm"
              // On a screen of its own the oldest leads; beside other things the screen's own act does.
              variant={page && index === 0 ? "primary" : "secondary"}
              disabled={busy}
              className="max-sm:min-h-11"
              onClick={() => void run(() => onNext(item), item.next, onUndo && (() => onUndo(item)))}
            >
              {item.next}
            </Button>
          )}
        </div>
      )}
    </li>
  );

  return (
    <section
      aria-label={label}
      className={cn("@container min-w-0 space-y-5 text-body text-ink wrap-anywhere", !page && "rounded-(--r-card) bg-card p-4 shadow-(--shadow-surface)", className)}
    >
      {!page && (
        <BlockHeader
          mark={<Pause />}
          title={label}
          line={open.length ? `${num(open.length)} ${say.stopped} · ${say.oldest} ${stretch(open[0].minutes)}` : undefined}
        />
      )}
      {groups.length > 1 && (
        <div role="group" aria-label={say.reasons} className="grid grid-cols-2 gap-2 @2xl:grid-cols-4">
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              aria-pressed={only === group.id}
              onClick={() => (onReasonChange ?? keep)(only === group.id ? "" : group.id)}
              className="min-w-0 rounded-xl bg-surface-sunken p-3 text-left outline-none hover:bg-fill focus-visible:shadow-(--shadow-focus) aria-pressed:bg-card aria-pressed:ring-1 aria-pressed:ring-brand"
            >
              <span className="block truncate text-xs text-ink-secondary">{group.label}</span>
              <span className="text-figure font-medium tabular-nums">{num(group.count)}</span>{" "}
              <span className="text-xs whitespace-nowrap text-ink-secondary">{say.upTo(stretch(group.longest))}</span>
            </button>
          ))}
        </div>
      )}
      {shown.length ? (
        <ol className={cn(page && "rounded-(--r-card) bg-card p-4 shadow-(--shadow-surface)")}>{shown.map(row)}</ol>
      ) : (
        <p role="status" className="py-6 text-center text-ink-secondary">{say.empty}</p>
      )}
      {chased.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-medium text-ink-secondary">
            {say.chased} · {num(chased.length)}
          </h3>
          <ul className="divide-y divide-hairline rounded-xl bg-surface-sunken px-3">
            {chased.map(({ item, minutes }) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                <div className="min-w-0">
                  {title(item)}
                  <p className="text-xs text-ink-secondary">
                    {item.chased!.label} · <time dateTime={item.chased!.at}>{dateTime(item.chased!.at)}</time>
                  </p>
                </div>
                <p className="text-xs text-ink-secondary">
                  {stretch(minutes)}
                  {item.chased!.again && ` · ${say.again} ${dayMonth(item.chased!.again)}`}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
