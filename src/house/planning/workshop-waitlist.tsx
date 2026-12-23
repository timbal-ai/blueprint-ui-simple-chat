import { RecordLink } from "@/lib/record-link";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { dayMonth, num, time } from "@/house/format";
import { Avatar } from "@/stacks/ui/avatar";
import { PlanningFrame } from "./planning-frame";
import { words } from "@/house/locale";
import { Users } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { cn } from "@/lib/utils";
import { confirmWrite, nextOffer, type SeatRequest } from "./capacity";

export type { SeatRequest } from "./capacity";
export interface WorkshopWaitlistProps {
  /** Each guest name opens their request. */
  rowHref?: (row: SeatRequest) => string;
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  detail?: string;
  roster?: readonly string[];
  cancellation?: string;
  deadline?: string;
  label: string;
  capacity: number;
  /** Confirmed bookings, including accepted offers. */
  enrolled: number;
  requests: readonly SeatRequest[];
  /** Send one invitation. The parent supplies fresh states when a guest replies. */
  onOffer: (id: string) => void | Promise<void>;
  className?: string;
}

export function WorkshopWaitlist({
  label,
  rowHref, page,
  capacity,
  enrolled,
  requests,
  onOffer,
  className,
  detail,
  roster = [],
  cancellation,
  deadline,
}: WorkshopWaitlistProps) {
  const say = words.work.planning.wait;
  const c = words.work.planning.calendar;
  const next = nextOffer(capacity, enrolled, requests);
  const active = requests.filter((request) => request.state === "pending" || request.state === "waiting");
  const t = words.work.planning.detail;
  const pending = active.filter((r) => r.state === "pending");
  const free = capacity - enrolled - pending.length;
  return (
    <PlanningFrame
      page={page}
      label={label}
      icon={<Users />}
      detail={detail}
      className={className}
      status={enrolled >= capacity ? say.full : free > 0 ? `${t.seat} · ${num(free)}` : say.pending}
    >
      <div className="grid items-start gap-3 @2xl:grid-cols-2">
        <div className="space-y-3 rounded-xl bg-surface-sunken p-4">
          <p className="flex items-baseline justify-between">
            <span className="text-heading font-medium">{say.seats}</span>
            <span className="text-body text-ink-secondary tabular-nums">
              <span className="text-figure font-medium text-ink">{num(enrolled)}</span> / {num(capacity)}
            </span>
          </p>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(capacity, 100) }, (_, i) => (
              <i
                key={i}
                className={cn(
                  "h-1 flex-1 rounded-full",
                  i < (enrolled / Math.max(1, capacity)) * Math.min(capacity, 100) ? "bg-ink-secondary" : "bg-fill",
                )}
              />
            ))}
          </div>
          <ul className="grid gap-2 @md:grid-cols-2">
            {Array.from({ length: Math.min(100, capacity) }, (_, i) => {
              const name = i < enrolled ? roster[i] : pending[i - enrolled]?.label;
              return (
                <li
                  key={i}
                  className={cn(
                    "flex min-h-14 items-center gap-2 rounded-lg p-2",
                    name || i < enrolled ? "bg-card" : "border border-dash",
                  )}
                >
                  {name ? (
                    <Avatar name={name} size="sm" />
                  ) : (
                    <Users aria-hidden className="size-5 shrink-0 text-ink-secondary" />
                  )}
                  <div>
                    <span className="text-sm font-medium">{name ?? (i < enrolled ? num(i + 1) : t.seat)}</span>
                    <p className="text-xs text-ink-secondary">
                      {i < enrolled
                        ? say.accepted
                        : name
                          ? t.held
                          : i === enrolled + pending.length
                            ? cancellation
                            : null}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <ol aria-live="polite" className="space-y-2 rounded-xl bg-surface-sunken p-4">
          <li className="flex items-baseline justify-between text-heading font-medium">
            {say.waiting}
            <span className="text-figure tabular-nums">{num(active.length)}</span>
          </li>
          {requests.map((request, i) => (
            <li key={request.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-card p-3">
              <span className="text-xs text-ink-secondary tabular-nums">{num(i + 1)}</span>
              <Avatar name={request.label} size="sm" />
              <span className="min-w-20 flex-1 wrap-anywhere">
                <span className="text-sm font-medium">{rowHref ? <RecordLink to={rowHref(request)} className="hover:underline">{request.label}</RecordLink> : request.label}</span>
                {request.joined && (
                  <span className="block text-xs text-ink-secondary">
                    {t.since} {dayMonth(request.joined)}
                  </span>
                )}
              </span>
              {request === next ? (
                <>
                  <StatusBadge>{t.next}</StatusBadge>
                  <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
                    <span>{deadline && c.held(time(deadline))}</span>
                    <ConfirmButton
                      key={request.id}
                      title={say.ask(request.label)}
                      act={say.offer}
                      onConfirm={() => confirmWrite(() => onOffer(request.id))}
                    />
                  </div>
                </>
              ) : (
                <span className={cn("text-xs", request.state === "pending" ? "text-brand" : "text-ink-secondary")}>
                  {say[request.state]}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
      <footer className="border-t border-hairline pt-3 text-xs text-ink-secondary">
        {next
          ? [cancellation, c.offer(next.label)].filter(Boolean).join(". ")
          : pending.length
            ? `${say.pending} · ${pending.map((r) => r.label).join(", ")} ${deadline ? time(deadline) : ""}`
            : enrolled >= capacity
              ? say.full
              : say.empty}
      </footer>
    </PlanningFrame>
  );
}
