import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { confirmWrite, type Counter, type CounterAction } from "./capacity";

export type { Counter, CounterAction } from "./capacity";
export interface ServiceWalkInQueueProps {
  label: string;
  counters: readonly Counter[];
  /** Ticket numbers in service order. */
  waiting: readonly string[];
  onAction: (action: CounterAction) => void | Promise<void>;
  className?: string;
}

export function ServiceWalkInQueue({ label, counters, waiting, onAction, className }: ServiceWalkInQueueProps) {
  const say = words.work.planning.queue;
  return (
    <section aria-label={label} className={cn("min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface)",className)}>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline p-4">
        <h3 className="text-heading font-medium">{label}</h3>
        <p className="text-xs text-ink-secondary">{say.waiting} · {num(waiting.length)}</p>
      </header>
      <ul aria-live="polite" className="divide-y divide-hairline px-4">
        {counters.map(desk => {
          const ticket = desk.ticket ?? waiting[0];
          const act = (type: CounterAction["type"]) => <ConfirmButton key={`${ticket}-${type}`} act={say[type]}
            label={type === "call" ? `${say.call} · ${ticket}` : say[type]} variant={type === "absent" ? "ghost" : "primary"}
            title={say.ask(say[type],ticket,desk.label)} onConfirm={() => confirmWrite(() => onAction({ type, counter: desk.id, ticket }))} />;
          return <li key={desk.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div><p className="text-xs text-ink-secondary">{desk.label}</p>
              <p className="text-heading font-medium tabular-nums">{desk.ticket ?? say.idle}</p>
            </div>
            <div className="flex items-center gap-1">{desk.ticket ? <>{act("absent")}{act("done")}</> : ticket && act("call")}</div>
          </li>;
        })}
      </ul>
      <footer className="border-t border-hairline p-4">
        {waiting.length ? <ol aria-label={say.waiting} className="flex flex-wrap gap-x-5 gap-y-2 tabular-nums">
          {waiting.map((ticket,i) => <li key={ticket} className={i ? "text-ink-secondary" : "font-medium text-brand"}>{ticket}</li>)}
        </ol> : <p className="text-ink-secondary">{say.empty}</p>}
      </footer>
    </section>
  );
}
