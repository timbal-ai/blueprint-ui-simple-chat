import { Meter } from "@/house/figures/marks";
import { StatusBadge } from "@/house/state/status-badge";
import { Bell, Clock, type IconComponent } from "@/house/icons";
import { useState } from "react";
import { time, num, dayMonth } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Switch } from "@/stacks/ui/switch";
import { Avatar } from "@/stacks/ui/avatar";
import { toggle, useAction, type Choice } from "./actions";
import { byDay, type Notice } from "./model";
import {
  Blank,
  CountTabs,
  PeoplePanel,
} from "@/house/list/people-parts";
import { cn } from "@/lib/utils";
import { RecordLink } from "@/lib/record-link";
export type { Notice } from "./model";
export type NoticeFilters = { tab: string; limit: number };
export interface NotificationsInboxProps {
  /** Each notice opens its subject, independently of marking it read. */
  rowHref?: (notice: Notice) => string;
  /** Leave the title to the page and keep the unread count. */
  page?: boolean;
  /** Restore the unread tab and number shown on Back. */
  filters?: NoticeFilters;
  /** Save the next tab and number shown in the address. */
  onFiltersChange?: (filters: NoticeFilters) => void;
  kinds: readonly (Choice & { icon?: IconComponent })[];
  notices: readonly Notice[];
  muted: readonly string[];
  onMute: (ids: readonly string[], changed: string) => void | Promise<void>;
  onRead: (id: string, read: boolean) => void | Promise<void>;
  className?: string;
  onReadMany?: (ids: readonly string[], read: boolean) => void | Promise<void>;
  quiet?: {
    enabled: boolean;
    hours: string;
    change: (on: boolean) => void | Promise<void>;
  };
  retentionDays?: number;
  subtitle?: string;
}
export function NotificationsInbox({
  rowHref, page, filters, onFiltersChange,
  kinds,
  notices,
  muted,
  onMute,
  onRead,
  onReadMany,
  quiet,
  retentionDays,
  subtitle,
  className,
}: NotificationsInboxProps) {
  const w = words.work.people,
    say = words.work.assistant.notices,
    { run, busy } = useAction(),
    [own, set] = useState({ tab: "", limit: 10 }),
    { tab, limit } = filters ?? own;
  function change(next: NoticeFilters) {
    set(next);
    onFiltersChange?.(next);
  }
  const all = byDay(notices).flatMap(([, rows]) => rows);
  const unread = all.filter((n) => !n.read),
    filtered = tab ? unread : all,
    shown = filtered.slice(0, limit);
  const ids = unread.map((n) => n.id);
  return (
    <PeoplePanel
      page={page}
      primary
      className={cn("@container w-full", className)}
      title={w.inbox}
      subtitle={subtitle}
      end={
        <div className="min-w-24 space-y-2 text-right">
          <span className="text-heading font-medium">{num(unread.length)}</span>{" "}
          <span className="text-xs text-ink-secondary">{w.unread}</span>
          <Meter className="h-1 w-full" value={unread.length} max={all.length} />
        </div>
      }
    >
      <div className="flex flex-wrap justify-between gap-2">
        <CountTabs
          value={tab}
          change={(id) => {
            change({ tab: id, limit: id ? 5 : 10 });
          }}
          items={[
            { id: "", label: w.all, count: all.length },
            { id: "new", label: w.unread, count: unread.length },
          ]}
        />
        {onReadMany && (
          <Button
            variant="outline"
            size="sm"
            disabled={busy || !ids.length}
            onClick={() =>
              void run(
                () => onReadMany(ids, true),
                w.saved,
                () => onReadMany(ids, false),
              )
            }
          >
            {w.readAll}
          </Button>
        )}
      </div>
      <div className="grid gap-5 @2xl:grid-cols-4">
        <div className={page ? "space-y-3 @2xl:col-span-3" : "max-h-112 space-y-3 overflow-y-auto @2xl:col-span-3"}>
          {!shown.length && <Blank />}
          {byDay(shown).map(([day, list]) => (
            <section key={day}>
              <h4 className="flex justify-between px-2 text-xs text-ink-secondary">
                {day}
                <span>
                  {num(list.filter((n) => !n.read).length)} {w.unread}
                </span>
              </h4>
              {list.map((n) => {
                const option = kinds.find((k) => k.id === n.kind),
                  kind = option?.label ?? n.kind,
                  Icon = option?.icon ?? Bell;
                const label = `${n.actor ?? kind} · ${n.text} · ${n.read ? say.unread : say.read}`;
                const mark = () => void run(
                  () => onRead(n.id, !n.read),
                  w.saved,
                  () => onRead(n.id, n.read),
                );
                const look = "flex min-h-14 w-full items-start gap-3 rounded-xl px-2 py-3 text-left hover:bg-fill-hover";
                const content = (
                  <>
                    <span className="relative shrink-0">
                      <Avatar name={n.actor ?? kind} size="sm" />
                      <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full border border-hairline bg-card">
                        <Icon className="size-3" aria-hidden />
                      </span>
                    </span>
                    <span className="min-w-0 flex-1 space-y-1">
                      <span
                        className={
                          n.read
                            ? "text-sm text-ink-secondary"
                            : "text-sm font-medium text-ink"
                        }
                      >
                        {n.actor} {n.text}
                      </span>
                      {n.quote && (
                        <span className="block border-l-2 border-hairline pl-2 text-ink-secondary">
                          {n.quote}
                        </span>
                      )}
                      <span className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                        {[kind, n.context, muted.includes(n.kind) && say.muted]
                          .filter(Boolean)
                          .join(" · ")}
                        {n.before && (
                          <>
                            <s>{n.before}</s> →
                          </>
                        )}
                        {(n.after || n.due) && (
                          <StatusBadge progress={n.after ? "partial" : "none"}>
                            {n.after ?? dayMonth(n.due)}
                          </StatusBadge>
                        )}
                      </span>
                    </span>
                    <span className="text-xs text-ink-secondary">
                      {time(n.at)}
                    </span>
                    <span
                      className={cn(
                        "mt-1 size-2 shrink-0 rounded-full",
                        !n.read && "bg-ink",
                      )}
                    />
                  </>
                );
                return rowHref ? (
                  <div key={n.id} className="flex flex-wrap items-center gap-2">
                    <RecordLink to={rowHref(n)} className={cn(look, "min-w-48 flex-1")}>{content}</RecordLink>
                    <Button variant="outline" size="xs" disabled={busy} aria-label={label} onClick={mark}>
                      {n.read ? say.unread : say.read}
                    </Button>
                  </div>
                ) : (
                  <button key={n.id} className={look} disabled={busy} aria-label={label} onClick={mark}>{content}</button>
                );
              })}
            </section>
          ))}
        </div>
        <aside className="space-y-4 rounded-2xl bg-surface-sunken p-4 text-xs">
          <h4 className="text-heading font-medium">{say.settings}</h4>
          {kinds.map((k) => {
            const Icon = k.icon ?? Bell;
            const fresh = unread.filter((n) => n.kind === k.id).length;
            const total = all.filter((n) => n.kind === k.id).length;
            return (
              <div key={k.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="flex items-center gap-1.5 text-sm font-medium">
                      <Icon className="size-4" />
                      {k.label}
                    </span>
                    <div className="text-ink-secondary">
                      {num(total)} · {num(fresh)} {w.unread}
                    </div>
                  </div>
                  <Switch
                    aria-label={k.label}
                    checked={!muted.includes(k.id)}
                    disabled={busy}
                    onCheckedChange={() =>
                      void run(
                        () => onMute(toggle(muted, k.id), k.id),
                        w.saved,
                        () => onMute(muted, k.id),
                      )
                    }
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Meter className="h-1 w-full" max={total} value={fresh} />
                  <span className="shrink-0 tabular-nums">
                    {num(fresh)}/{num(total)}
                  </span>
                </div>
              </div>
            );
          })}
          {quiet && (
            <div className="flex items-center justify-between gap-1 border-t border-hairline pt-4">
              <div>
                <span className="flex items-center gap-1.5">
                  <Clock className="size-4" />
                  {w.quiet}
                </span>
                <p className="text-ink-secondary">
                  {w.silence} {quiet.hours}
                </p>
              </div>
              <Switch
                aria-label={w.quiet}
                disabled={busy}
                checked={quiet.enabled}
                onCheckedChange={(yes) =>
                  void run(
                    () => quiet.change(yes),
                    w.saved,
                    () => quiet.change(!yes),
                  )
                }
              />
            </div>
          )}
          <p className="text-ink-secondary">{w.channels}</p>
        </aside>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3 text-xs text-ink-secondary">
        <span>
          {num(shown.length)}/{num(filtered.length)}
          {retentionDays && ` · ${w.retention} ${num(retentionDays)} ${w.days}`}
        </span>
        {shown.length < filtered.length && (
          <Button variant="outline" size="sm" onClick={() => change({ tab, limit: limit + 10 })}>
            {w.older}
          </Button>
        )}
      </footer>
    </PeoplePanel>
  );
}
