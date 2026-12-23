import { useState, type KeyboardEvent, type ReactNode } from "react";

import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { ago, today } from "@/house/format";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import type { StateDef } from "@/house/state/define";
import { StatusBadge } from "@/house/state/status-badge";
import { RecordLink } from "@/lib/record-link";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { EmptyState } from "@/stacks/ui/empty-state";
import { toast } from "@/house/controls/toast";

import { nextWaiting, queueOrder, type Decision, type DecisionItem } from "./decision-queue-model";

export type { Decision, DecisionItem } from "./decision-queue-model";

/** Just the evidence for this decision. Link out to a dedicated route for the full record. */
export interface DecisionDetail {
  children: ReactNode;
}

interface QueueBase<T extends DecisionItem> {
  /** What waits, for assistive tech: "Time-off requests". */
  label: string;
  items: T[];
  className?: string;
  decisions: Decision[] | ((item: T) => Decision[]);
}

interface InlineQueue<T extends DecisionItem> {
  rowHref?: never;
  /** The open item (keep it in the address with `useUrlState`); `null` when none is. */
  openId: string | null;
  onOpenChange: (id: string | null) => void;
  /** Decide one: when it resolves, the next item that waits opens. A rejection leaves it open. Undo is the page's `toast`. */
  onDecide: (item: T, decision: Decision) => void | Promise<void>;
  /** The open item's evidence: who is away those days, the lines of the expense, the budget left. */
  detail: (item: T) => DecisionDetail;
}

export type DecisionQueueProps<T extends DecisionItem> = QueueBase<T> & (InlineQueue<T> | { rowHref: (item: T) => string });

/**
 * Requests, oldest first. With `rowHref` each is a link to its own page
 * with `DecisionActs`. For short inline decisions a row opens as a card in place;
 * deciding advances to the next request. Decided items stay below with
 * their outcome. Arrow keys walk the queue.
 *
 * @avoid Comparing many rows side by side, or acting on several at once:
 *   that is `TablePanel` with `waiting` and its bulk acts.
 */
export function DecisionQueue<T extends DecisionItem>(props: DecisionQueueProps<T>) {
  const { label, items, decisions, className } = props;
  const [busy, setBusy] = useState(false);
  const { waiting, decided } = queueOrder(items);

  const decide = async (item: T, decision: Decision) => {
    setBusy(true);
    try {
      if (props.rowHref) return;
      await props.onDecide(item, decision);
      props.onOpenChange(nextWaiting(items, item.id));
    } finally {
      setBusy(false);
    }
  };

  const decisionList = (item: T) => (typeof decisions === "function" ? decisions(item) : decisions);
  const group = {
    openId: props.rowHref ? null : props.openId,
    busy,
    onOpen: props.rowHref ? undefined : props.onOpenChange,
    href: props.rowHref,
    mark: (item: T) => markOf(item, decisionList(item)),
    evidence: (item: T) => props.rowHref ? null : (
      <div className="border-t border-hairline motion-safe:transition-opacity motion-safe:duration-200 starting:opacity-0">
        <div className="flex min-w-0 flex-col gap-4 p-4">{props.detail(item).children}</div>
        {!item.decided ? (
          <div className="border-t border-hairline px-4 py-3">
            <DecisionActs decisions={decisionList(item)} disabled={busy} onDecide={(decision) => decide(item, decision)} />
          </div>
        ) : null}
      </div>
    ),
  };

  return (
    <div aria-label={label} role="group" onKeyDown={walk} className={cn("flex min-w-0 flex-col gap-4", className)}>
      {waiting.length === 0 ? (
        <EmptyState variant="first-use" title={words.queue.clear} description={words.queue.clearText} className="mx-auto" />
      ) : (
        <Group label={words.queue.waiting} items={waiting} {...group} />
      )}
      {decided.length > 0 ? <Group label={words.queue.decided} items={decided} {...group} quiet /> : null}
    </div>
  );
}

function Group<T extends DecisionItem>({
  label,
  items,
  openId,
  busy,
  onOpen,
  href,
  mark,
  evidence,
  quiet = false,
}: {
  label: string;
  items: T[];
  openId: string | null;
  busy: boolean;
  onOpen?: (id: string | null) => void;
  href?: (item: T) => string;
  mark: (item: T) => ReactNode;
  evidence: (item: T) => ReactNode;
  quiet?: boolean;
}) {
  return (
    <section aria-label={label} className={cn("flex min-w-0 flex-col", href ? "gap-2" : "gap-0.5")}>
      <h3 className={cn("text-xs font-medium text-ink-secondary", !href && "px-4 pb-1")}>{label}</h3>
      <ul className={cn("flex min-w-0 flex-col", href ? "divide-y divide-hairline rounded-(--r-card) bg-card shadow-(--shadow-surface)" : "gap-0.5")}>
        {items.map((item) => {
          const current = item.id === openId;
          const byline = [item.who, item.detail].filter(Boolean).join(" · ");
          const look = cn(
            "flex w-full min-w-0 items-start gap-3 text-left outline-none transition-colors hover:bg-fill-hover",
            // On the card, the end rows take its corners: a square fill would stick out of the curve, and the ring stays inside.
            href
              ? "px-4 py-3 group-first/row:rounded-t-(--r-card) group-last/row:rounded-b-(--r-card) focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-brand"
              : current
                ? "rounded-t-(--r-card) px-4 py-3 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-brand"
                : "rounded-lg px-4 py-2.5 focus-visible:shadow-(--shadow-focus)",
          );
          const row = (
            <>
              <Avatar name={item.who} size="sm" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex min-w-0 items-baseline justify-between gap-3">
                  {current ? <span className="text-sm wrap-anywhere text-ink">{item.title}</span> : <Truncated text={item.title} className={cn("text-sm", quiet ? "text-ink-secondary" : "text-ink")} />}
                  <span className="shrink-0 text-xs text-ink-tertiary tabular-nums">{ago(item.since)}</span>
                </span>
                <span className="flex min-w-0 items-start justify-between gap-3 text-xs text-ink-tertiary">
                  {current ? <span className="wrap-anywhere">{byline}</span> : <Truncated text={byline} />}
                  {mark(item)}
                </span>
              </span>
            </>
          );
          return (
            <li
              key={item.id}
              // The open request is one card: its row, the evidence and the decision share an edge, so it is clear what is being decided.
              className={cn("group/row min-w-0", current && "my-2 rounded-(--r-card) bg-card shadow-(--shadow-surface) first:mt-0 last:mb-0")}
            >
              {href ? (
                <RecordLink to={href(item)} data-queue-row="" className={look}>
                  {row}
                </RecordLink>
              ) : (
                <button type="button" data-queue-row="" disabled={busy} aria-expanded={current} onClick={() => onOpen?.(current ? null : item.id)} className={look}>
                  {row}
                </button>
              )}
              {current ? evidence(item) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** What a row says beside its name: the product's state if it has one, else the decision it got, else that it is overdue; a normal wait says nothing. */
function markOf(item: DecisionItem, decisions: Decision[]): ReactNode {
  if (item.state !== undefined) return <StateBadge state={item.state} />;
  if (item.decided) return <StatusBadge tone="neutral" progress="complete" className="shrink-0">{decisions.find((decision) => decision.id === item.decided)?.done ?? item.decided}</StatusBadge>;
  if (item.due && item.due < today()) return <StatusBadge tone="danger" className="shrink-0">{words.queue.overdue}</StatusBadge>;
  return null;
}

function StateBadge({ state }: { state: string | StateDef }) {
  return typeof state === "string" ? (
    <StatusBadge state={state} className="shrink-0" />
  ) : (
    <StatusBadge tone={state.tone} progress={state.progress} className="shrink-0">
      {state.label}
    </StatusBadge>
  );
}

/** The decision at the foot of the open item: one that cannot be undone asks first. */
export function DecisionActs({ decisions, disabled, onDecide }: { decisions: Decision[]; disabled: boolean; onDecide: (decision: Decision) => Promise<void> }) {
  const finals = decisions.filter((decision) => decision.final);
  const buttons = decisions.filter((decision) => !decision.final);
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {buttons.map((decision) => (
        <Button
          key={decision.id}
          variant={decision.primary && !finals.length ? "primary" : "secondary"}
          size="sm"
          disabled={disabled}
          onClick={() => void onDecide(decision).catch(() => toast.error(words.confirm.failed))}
        >
          {decision.label}
        </Button>
      ))}
      {finals.map((decision) => (
        <ConfirmButton
          key={decision.id}
          act={decision.label}
          variant={finals.some((d) => d.primary) && !decision.primary ? "outline" : "primary"}
          title={decision.question ?? words.confirm.ask(decision.label)}
          description={words.confirm.final}
          disabled={disabled}
          onConfirm={() => onDecide(decision)}
        />
      ))}
    </div>
  );
}

/** Up and down move between the queue's rows. */
function walk(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-queue-row]")];
  const at = rows.indexOf(event.target as HTMLElement);
  if (at < 0) return;
  const next = rows[at + (event.key === "ArrowDown" ? 1 : -1)];
  if (!next) return;
  event.preventDefault();
  next.focus();
}
