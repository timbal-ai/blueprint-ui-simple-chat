import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { ToneMark } from "@/house/figures/marks";
import { dateTime, num } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { Frame } from "./frame";
import { confirmed, newest, type Timed } from "./model";

export interface Attempt extends Timed {
  ok: boolean;
  response: string;
}
export interface AttemptHistoryProps {
  label: string;
  eventId: string;
  /** Append in sending order, including attempts within the same second. */
  attempts: readonly Attempt[];
  onRetry: (eventId: string) => void | Promise<void>;
  className?: string;
}

export function AttemptHistory({ label, eventId, attempts, onRetry, className }: AttemptHistoryProps) {
  const say = words.work.delivery.attempts;
  const rows = newest([...attempts].reverse());
  const latest = rows[0];
  return (
    <Frame title={label} className={className}>
      <code className="px-4 pb-3 text-xs text-ink-secondary">{eventId}</code>
      {!latest ? <PanelEmpty>{say.empty}</PanelEmpty> : <>
        <ol className="divide-y divide-hairline border-y border-hairline px-4">
          {rows.map((attempt, index) => (
            <li key={attempt.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-x-3 text-xs text-ink-secondary">
                <span>{say.attempt} {num(rows.length - index)}</span><time dateTime={attempt.at}>{dateTime(attempt.at)}</time>
              </div>
              <p className="mt-1 flex items-center gap-2"><ToneMark tone={attempt.ok ? "success" : "danger"} />{attempt.label}</p>
            </li>
          ))}
        </ol>
        <footer className="p-4" aria-live="polite">
          <p className="text-xs text-ink-secondary">{say.response}</p>
          <pre className="mt-1 text-body whitespace-pre-wrap wrap-anywhere">{latest.response}</pre>
          {!latest.ok && <div className="mt-3 flex justify-end">
            <ConfirmButton key={eventId} act={say.retry} title={say.ask(eventId)} onConfirm={() => confirmed(() => onRetry(eventId))} />
          </div>}
        </footer>
      </>}
    </Frame>
  );
}
