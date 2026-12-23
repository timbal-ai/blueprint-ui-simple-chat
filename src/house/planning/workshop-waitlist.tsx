import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { confirmWrite, nextOffer, type SeatRequest } from "./capacity";

export type { SeatRequest } from "./capacity";
export interface WorkshopWaitlistProps {
  label: string;
  capacity: number;
  /** Confirmed bookings, including accepted offers. */
  enrolled: number;
  requests: readonly SeatRequest[];
  /** Send one invitation. The parent supplies fresh states when a guest replies. */
  onOffer: (id: string) => void | Promise<void>;
  className?: string;
}

export function WorkshopWaitlist({ label, capacity, enrolled, requests, onOffer, className }: WorkshopWaitlistProps) {
  const say = words.work.planning.wait;
  const next = nextOffer(capacity,enrolled,requests);
  const active = requests.filter(request => request.state === "pending" || request.state === "waiting");
  return (
    <section aria-label={label} className={cn("min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface)",className)}>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline p-4">
        <h3 className="text-heading font-medium">{label}</h3>
        <span className="text-xs text-ink-secondary tabular-nums">{enrolled >= capacity ? say.full : say.seats} · {num(enrolled)}/{num(capacity)}</span>
      </header>
      <ol aria-live="polite" className="divide-y divide-hairline px-4">
        {requests.map((request,i) => <li key={request.id} className="flex flex-wrap items-center gap-3 py-3">
          <span className="text-xs text-ink-secondary tabular-nums">{num(i+1)}</span>
          <span className="min-w-20 flex-1 wrap-anywhere">{request.label}</span>
          {request === next ? <ConfirmButton key={request.id} title={say.ask(request.label)} act={say.offer}
            onConfirm={() => confirmWrite(() => onOffer(request.id))} /> :
            <span className={cn("text-xs",request.state === "pending" ? "text-brand" : "text-ink-secondary")}>{say[request.state]}</span>}
        </li>)}
      </ol>
      {!active.length && <p className="p-4 text-ink-secondary">{say.empty}</p>}
    </section>
  );
}
