import { RecordLink } from "@/lib/record-link";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num, time } from "@/house/format";
import { Avatar } from "@/stacks/ui/avatar";
import { PlanningFrame } from "./planning-frame";
import { words } from "@/house/locale";
import { Ticket } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { confirmWrite, type Counter, type CounterAction } from "./capacity";

export type { Counter, CounterAction } from "./capacity";
export interface ServiceWalkInQueueProps {
  /** Each ticket number opens its record. */
  rowHref?: (row: string) => string;
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  detail?: string;
  tickets?: Record<string, { service: string; since: string }>;
  history?: readonly (CounterAction & { at: string })[];
  label: string;
  counters: readonly Counter[];
  /** Ticket numbers in service order. */
  waiting: readonly string[];
  onAction: (action: CounterAction) => void | Promise<void>;
  className?: string;
}

export function ServiceWalkInQueue({
  label,
  rowHref, page,
  counters,
  waiting,
  onAction,
  className,
  detail,
  tickets = {},
  history = [],
}: ServiceWalkInQueueProps) {
  const say = words.work.planning.queue;
  const t = words.work.planning.detail;
  const c = words.work.planning.calendar;
  const number = (ticket: string) => rowHref ? <RecordLink to={rowHref(ticket)} className="hover:underline">{ticket}</RecordLink> : ticket;
  const idle = counters.find((d) => !d.ticket);
  return (
    <PlanningFrame
      page={page}
      label={label}
      icon={<Ticket />}
      className={className}
      detail={detail}
      status={`${say.waiting} · ${num(waiting.length)}`}
    >
      <ul aria-live="polite" className="grid gap-3 @xl:grid-cols-2">
        {counters.map((desk) => {
          const ticket = desk.ticket ?? waiting[0];
          const act = (type: CounterAction["type"]) => (
            <ConfirmButton
              key={`${ticket}-${type}`}
              act={say[type]}
              label={type === "call" ? `${say.call} · ${ticket}` : say[type]}
              variant={
                type === "absent"
                  ? "ghost"
                  : desk === (idle && waiting.length ? idle : counters.find((d) => d.ticket))
                    ? "primary"
                    : "outline"
              }
              title={say.ask(say[type], ticket, desk.label)}
              onConfirm={() => confirmWrite(() => onAction({ type, counter: desk.id, ticket }))}
            />
          );
          const started = history.find((a) => a.type === "call" && a.ticket === desk.ticket);
          return (
            <li key={desk.id} className="space-y-3 rounded-xl bg-surface-sunken p-4">
              <p className="flex items-center justify-between">
                <span className="text-heading font-medium">{desk.label}</span>
                <StatusBadge>{desk.ticket ? c.serving : say.idle}</StatusBadge>
              </p>
              <div>
                <p
                  className={
                    desk.ticket
                      ? "font-mono text-display font-medium tabular-nums"
                      : "text-heading font-medium text-ink-secondary"
                  }
                >
                  {desk.ticket ? number(desk.ticket) : desk.ticket ?? c.ready}
                </p>
                <p className="text-xs text-ink-secondary">
                  {desk.ticket
                    ? [tickets[ticket]?.service, started && `${t.since} ${time(started.at)}`]
                        .filter(Boolean)
                        .join(" · ")
                    : ticket
                      ? `${t.next} · ${ticket}`
                      : say.empty}
                </p>
              </div>
              {desk.agent && (
                <p className="flex items-center gap-2 text-sm font-medium text-ink">
                  <Avatar size="xs" name={desk.agent} />
                  {desk.agent}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1">
                {desk.ticket ? (
                  <>
                    {act("absent")}
                    {act("done")}
                  </>
                ) : (
                  ticket && act("call")
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="grid items-start gap-3 @xl:grid-cols-2">
        <div className="space-y-2 rounded-xl bg-surface-sunken p-4">
          <h4 className="text-heading font-medium">{say.waiting}</h4>
          {waiting.length ? (
            <ol aria-label={say.waiting} className="space-y-2 tabular-nums">
              {waiting.map((ticket, i) => (
                <li key={ticket} className="flex items-center justify-between rounded-lg bg-card px-3 py-2">
                  <div>
                    <span className="font-mono text-sm font-medium">{number(ticket)}</span>
                    <p className="text-xs text-ink-secondary">{tickets[ticket]?.service}</p>
                  </div>
                  <div className="text-right text-xs">
                    {!i && <StatusBadge>{t.next}</StatusBadge>}
                    {tickets[ticket] && (
                      <p className="text-ink-secondary">
                        {t.since} {time(tickets[ticket].since)}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-ink-secondary">{say.empty}</p>
          )}
        </div>
        <div className="space-y-3 rounded-xl bg-surface-sunken p-4">
          <h4 className="flex items-baseline justify-between">
            <span className="text-heading font-medium">{t.log}</span>
            <span className="text-xs text-ink-secondary">
              {say.absent} · {num(history.filter((a) => a.type === "absent").length)}
            </span>
          </h4>
          {history.map((a, i) => {
            const desk = counters.find((c) => c.id === a.counter);
            return (
              <div key={i} className="border-l border-dash pl-3 text-xs">
                <span className="float-right">{time(a.at)}</span>
                {number(a.ticket)} · {desk?.label} · {say[a.type]}
                <p className="mt-1 text-ink-secondary">
                  {tickets[a.ticket]?.service} · {desk?.agent}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      <footer className="border-t border-hairline pt-4 text-xs text-ink-secondary">
        {waiting.length ? (idle ? c.next(idle.label, waiting[0]) : `${t.next} · ${waiting[0]}`) : say.empty}
      </footer>
    </PlanningFrame>
  );
}
