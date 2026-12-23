import { GlyphButton } from "@/house/controls/glyph-button";
import { useEffect, useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Avatar } from "@/stacks/ui/avatar";
import { SupportReply, type ReplyState } from "./support-reply";
import type { SupportDraft, DraftFact } from "./support-draft";
import {
  Archive,
  Clock,
  UndoArrow,
  MessageSquare,
  Pause,
  Play,
  Plus,
  X,
  FileText,
  type IconComponent,
} from "@/house/icons";
import { ConversationViewer, type Message } from "@/house/conversation/conversation-viewer";
import { num, time } from "@/house/format";
import { words } from "@/house/locale";

import { Input } from "@/stacks/ui/input";
import { Button } from "@/stacks/ui/button";
import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { Check, Copy, Mail, Phone, Building, Inbox, MapPin } from "@/house/icons";
import { toggle, useAction } from "./actions";
import { PeoplePanel, Blank, Meter, CountTabs } from "@/house/list/people-parts";
import { cn } from "@/lib/utils";
import { safeHref } from "@/lib/safe-url";
import { RecordLink } from "@/lib/record-link";
import { usePreview } from "@/house/list/use-preview";
export interface SupportMail {
  id: string;
  subject: string;
  reason: string;
  customer: {
    name: string;
    email: string;
    detail: string;
    phone?: string;
    city?: string;
  };
  body: string;
  messages?: readonly Message[];
  channel?: string;
  draft: string;
  draftFacts?: readonly DraftFact[];
  unsorted?: boolean;
  at?: string;
  tags?: readonly string[];
  account?: {
    name: string;
    detail: string;
    facts: readonly [string, string][];
    events: readonly [string, string, IconComponent?][];
  };
  accepted?: boolean;
}
type Rewrite = "warm" | "plain" | "formal" | "short" | "long";
export type SupportFilters = { tab: string; picked?: string };
export interface SupportInboxProps {
  /** Open the mail's page from its preview subject, or directly from a narrow list. */
  rowHref?: (mail: SupportMail) => string;
  /** The page header names the inbox. */
  page?: boolean;
  /** Restore the group and previewed mail on Back. */
  filters?: SupportFilters;
  /** Save the current group and preview in the address. */
  onFiltersChange?: (filters: SupportFilters) => void;
  label: string;
  /** Read-only classification. Persist a suggestion only through onMove or onAccept. */
  triage?: (mail: SupportMail, signal: AbortSignal) => Promise<{ group: string; reason: string }>;
  groups: readonly { label: string; icon?: IconComponent; messages: readonly SupportMail[] }[];
  onSend: (id: string, reply: string, subject?: string, when?: string) => void | Promise<void>;
  className?: string;
  onMove?: (id: string, group: string) => void | Promise<void>;
  onAccept?: (ids: readonly string[], accepted: boolean) => void | Promise<void>;
  onTags?: (id: string, tags: readonly string[]) => void | Promise<void>;
  rewrite?: (
    mail: SupportMail,
    style: Rewrite,
    draft: string,
  ) => string | SupportDraft | Promise<string | SupportDraft>;
  schedule?: string | readonly string[];
  onCall?: (mail: SupportMail) => void | Promise<void>;
}
export function SupportInbox({
  page, rowHref, filters, onFiltersChange,
  label,
  triage,
  groups,
  onSend,
  onAccept,
  onMove,
  onTags,
  rewrite,
  schedule,
  onCall,
  className,
}: SupportInboxProps) {
  const w = words.work.people,
    { run, busy } = useAction();
  const { frame, direct } = usePreview<HTMLDivElement>(!!rowHref, 42);
  const [own, set] = useState<SupportFilters>({ tab: "" }),
    { tab, picked = "" } = filters ?? own,
    [paused, pause] = useState(false);
  const [suggestions, suggest] = useState(new Map<string, { group: string; reason: string }>());
  const [failed, fail] = useState("");
  const [drafts, edit] = useState(new Map<string, ReplyState>());
  const [tag, type] = useState(""),
    [adding, add] = useState("");
  const all = groups.flatMap((g) => g.messages);
  const queue: SupportMail[] = [];
  const destinations = new Map(groups.map((g) => [g.label, [] as SupportMail[]]));
  for (const group of groups) {
    for (const m of group.messages) {
      const suggestion = suggestions.get(m.id);
      if (triage && m.unsorted && !m.accepted && !suggestion) queue.push(m);
      else (destinations.get(suggestion?.group ?? group.label) ?? destinations.get(group.label)!).push(m);
    }
  }
  const next = queue[0];
  useEffect(() => {
    if (paused || !next || failed === next.id || !triage) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function classify(item: SupportMail, read: NonNullable<SupportInboxProps["triage"]>) {
      try {
        const result = await read(item, signal);
        if (signal.aborted) return;
        if (!groups.some((g) => g.label === result.group)) throw new Error();
        suggest((prev) => new Map(prev).set(item.id, result));
      } catch {
        if (!signal.aborted) fail(item.id);
      }
    }
    void classify(next, triage);
    return () => controller.abort();
  }, [paused, next, failed, triage, groups]);
  const classified = groups.map((g, i) => ({
    ...g,
    Icon: g.icon ?? [UndoArrow, Clock, Archive][i] ?? Inbox,
    messages: destinations.get(g.label)!,
  }));
  // One line of segments cuts long names in half; past this the reasons wrap as chips.
  const roomy = classified.reduce((sum, g) => sum + g.label.length, w.all.length) <= 26;
  const visible = classified.filter((g) => !tab || g.label === tab);
  const items = visible.flatMap((g) => g.messages);
  const mail = items.find((m) => m.id === picked) ?? items[0],
    customer = mail?.customer,
    account = mail?.account;
  const progress = all.length - queue.length;
  const pending = classified.flatMap((g) => g.messages.filter((m) => !m.accepted).map((m) => m.id));
  const reason = (m: SupportMail) => suggestions.get(m.id)?.reason ?? m.reason;
  function select(id: string, group = tab) {
    const next = { tab: group, picked: id };
    set(next);
    onFiltersChange?.(next);
    type("");
    add("");
  }
  async function move(m: SupportMail, group: string) {
    await onMove?.(m.id, group);
    suggest((prev) => new Map(prev).set(m.id, { group, reason: reason(m) }));
  }
  function summary(m: SupportMail, sorted: boolean) {
    return (
      <span className="flex min-w-0 items-center gap-2">
        <Avatar name={m.customer.name} size="xs" className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1">
            <span className="truncate text-sm font-medium text-ink">{m.customer.name}</span>
            {m.at && <span className="ml-auto shrink-0 text-xs text-ink-secondary">{time(m.at)}</span>}
          </span>
          <span className="block truncate text-body text-ink-secondary">{m.subject}</span>
          {sorted && (
            <span className="flex items-center gap-1 text-xs text-ink-secondary">
              <MessageSquare className="size-3 shrink-0" />
              <span className="truncate">{reason(m)}</span>
            </span>
          )}
        </span>
      </span>
    );
  }
  function accept(ids: string[]) {
    if (onAccept)
      void run(
        () => onAccept(ids, true),
        w.saved,
        () => onAccept(ids, false),
      );
  }
  function updateTags(next: readonly string[]) {
    if (onTags)
      void run(
        async () => {
          await onTags(mail.id, next);
          add("");
          type("");
        },
        w.saved,
        () => onTags(mail.id, mail.tags ?? []),
      );
  }
  return (
    <div ref={frame} className={cn("support-work people-work @container w-full min-w-0 text-body text-ink", className)}>
      <div className="grid items-start gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
        <PeoplePanel
          page={page}
          primary={!mail}
          title={
            <span className="flex items-center gap-2">
              <Inbox className="size-5" />
              {label}
            </span>
          }
        >
          {all.length > 0 && roomy && (
            <SegmentedControl
              size="sm"
              aria-label={label}
              layout="stretch"
              value={tab}
              onValueChange={(id) => select("", id)}
              options={[
                { value: "", label: `${w.all} ${num(all.length)}` },
                ...classified.map((g) => ({ value: g.label, label: `${g.label} ${num(g.messages.length)}` })),
              ]}
            />
          )}
          {all.length > 0 && !roomy && (
            <CountTabs
              value={tab}
              change={(id) => select("", id)}
              items={[{ id: "", label: w.all, count: all.length }, ...classified.map((g) => ({ id: g.label, label: g.label, count: g.messages.length }))]}
            />
          )}
          {failed && failed === next?.id && (
            <div role="alert">
              {w.triageFailed}{" "}
              <Button variant="outline" size="xs" onClick={() => fail("")}>
                {w.retry}
              </Button>
            </div>
          )}
          <div className="max-h-96 space-y-3 overflow-y-auto @4xl:max-h-160">
            {!tab && queue.length > 0 && (
              <section aria-live="polite">
                <h4 className="text-xs text-ink-secondary">
                  {w.sorting} · {num(queue.length)}
                </h4>
                {queue.map((m) => (
                  <div key={m.id} className="p-2">
                    {rowHref ? <RecordLink to={rowHref(m)}>{summary(m, false)}</RecordLink> : summary(m, false)}
                  </div>
                ))}
              </section>
            )}
            {!items.length && (!queue.length || tab) && <Blank />}
            {visible
              .filter((g) => g.messages.length)
              .map((g) => (
                <section key={g.label}>
                  <h4 className="mb-1 text-xs text-ink-secondary">
                    {g.label} · {num(g.messages.length)}
                  </h4>
                  {g.messages.map((m) => (
                    <div
                      key={m.id}
                      className={cn(
                        "support-row flex items-center rounded-xl p-1 hover:bg-fill-hover",
                        !direct && mail === m && "bg-surface-sunken",
                      )}
                    >
                      {direct && rowHref ? (
                        <RecordLink to={rowHref(m)} className="min-w-0 flex-1 rounded-lg p-1 text-left">
                          {summary(m, true)}
                        </RecordLink>
                      ) : <button
                        className="min-w-0 flex-1 rounded-lg p-1 text-left"
                        aria-pressed={m === mail}
                        onClick={() => select(m.id)}
                      >
                        {summary(m, true)}
                      </button>}
                      {onMove && (
                        <DropdownMenu
                          trigger={<g.Icon className="size-4" />}
                          glyphLabel={`${w.edit} · ${g.label} · ${m.subject}`}
                          triggerClassName="size-7! text-ink-secondary"
                          align="end"
                          groups={[
                            {
                              items: classified.map((next) => ({
                                icon: <next.Icon className="size-4" />,
                                id: next.label,
                                label: next.label,
                                disabled: busy || next.label === g.label,
                                onSelect: () =>
                                  void run(
                                    () => move(m, next.label),
                                    w.saved,
                                    () => move(m, g.label),
                                  ),
                              })),
                            },
                          ]}
                        />
                      )}
                      {onAccept && !m.accepted && (
                        <GlyphButton
                          variant="ghost"
                          size="sm"
                          label={`${w.accept} · ${m.subject}`}
                          disabled={busy}
                          onClick={() => accept([m.id])}
                        >
                          <Check className="size-4" />
                        </GlyphButton>
                      )}
                    </div>
                  ))}
                </section>
              ))}
          </div>
          {(onAccept || triage) && !!all.length && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Meter value={progress} max={all.length} />
              <span className="text-xs">
                {num(progress)}/{num(all.length)}
              </span>
              {progress < all.length && (
                <Button
                  size="sm"
                  variant="outline"
                  leadingIcon={paused ? <Play /> : <Pause />}
                  onClick={() => pause(!paused)}
                >
                  {paused ? w.resume : w.pause}
                </Button>
              )}
              {onAccept && (
                <Button
                  leadingIcon={<Check />}
                  size="sm"
                  disabled={busy || !pending.length}
                  onClick={() => accept(pending)}
                >
                  {w.accept} {num(pending.length)}
                </Button>
              )}
            </div>
          )}
        </PeoplePanel>
        {mail && !direct && (
          <>
            <div className="min-w-0 space-y-3">
              {classified[0]?.messages.includes(mail) && classified[0].messages.length > 1 && (
                <div className="flex flex-wrap items-center gap-1">
                  <span className="mr-1 text-xs text-ink-secondary">{classified[0].label}</span>
                  {classified[0].messages.map((m) => (
                    <Button
                      key={m.id}
                      size="xs"
                      variant="outline"
                      className={cn("gap-1", m === mail && "bg-brand-tint! text-brand-ink!")}
                      leadingIcon={<Avatar size="xs" name={m.customer.name} />}
                      aria-pressed={m === mail}
                      onClick={() => select(m.id)}
                    >
                      {m.customer.name}
                    </Button>
                  ))}
                </div>
              )}
              <PeoplePanel
                primary
                avatar={customer.name}
                title={customer.name}
                subtitle={rowHref ? <RecordLink to={rowHref(mail)} className="hover:underline">{mail.subject}</RecordLink> : mail.subject}
                end={mail.at && <span className="text-xs text-ink-secondary">{time(mail.at)}</span>}
              >
                {mail.messages?.length ? (
                  <ConversationViewer
                    embedded
                    conversation={{
                      id: mail.id,
                      subject: mail.subject,
                      customer: customer.name,
                      channel: mail.channel ?? words.parts.talk.viewer.email,
                      messages: mail.messages,
                    }}
                  />
                ) : (
                  <p className="whitespace-pre-wrap text-sm">{mail.body}</p>
                )}
                <p className="flex items-start gap-2 text-body text-ink-secondary">
                  <MessageSquare className="mt-0.5 size-4 shrink-0" />
                  {reason(mail)}
                </p>
              </PeoplePanel>
              <SupportReply
                key={mail.id}
                mail={mail}
                onSend={onSend}
                rewrite={rewrite}
                schedule={schedule}
                reply={drafts.get(mail.id) ?? { subject: mail.subject, text: mail.draft, facts: mail.draftFacts }}
                change={(next) => edit((prev) => new Map(prev).set(mail.id, next))}
              />
            </div>
            <div className="min-w-0 space-y-3">
              <PeoplePanel
                title={
                  <span className="flex items-center gap-3">
                    <Avatar name={customer.name} size="md" />
                    <span>
                      {customer.name}
                      <span className="block text-body font-normal text-ink-secondary">{customer.detail}</span>
                    </span>
                  </span>
                }
              >
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    variant="outline"
                    leadingIcon={<Mail />}
                    onClick={() => {
                      const href = safeHref(`mailto:${customer.email}`);
                      if (href) window.location.assign(href);
                    }}
                  >
                    {w.email}
                  </Button>
                  {onCall && (
                    <Button
                      className="flex-1"
                      variant="outline"
                      leadingIcon={<Phone />}
                      onClick={() => void run(() => onCall(mail))}
                    >
                      {w.call}
                    </Button>
                  )}
                </div>
                <div className="rounded-xl border border-hairline px-3 py-1 text-xs">
                  {[customer.email, customer.phone, customer.city].map(
                    (v, i) =>
                      v && (
                        <div key={v} className="flex items-center justify-between gap-2 py-1">
                          <span className="flex items-center gap-2">
                            {i === 0 ? (
                              <Mail className="size-4" />
                            ) : i === 1 ? (
                              <Phone className="size-4" />
                            ) : (
                              <MapPin className="size-4" />
                            )}
                            {v}
                          </span>
                          <GlyphButton
                            variant="ghost"
                            size="sm"
                            label={`${w.copy} · ${v}`}
                            onClick={() => void run(() => navigator.clipboard.writeText(v), w.copied)}
                          >
                            <Copy className="size-4" />
                          </GlyphButton>
                        </div>
                      ),
                  )}
                </div>
                {onTags && (
                  <div className="space-y-2">
                    <h4 className="text-xs">{w.tags}</h4>
                    <div className="flex flex-wrap gap-1">
                      {mail.tags?.map((t) => (
                        <Button
                          key={t}
                          aria-label={`${w.remove} · ${t}`}
                          disabled={busy}
                          size="xs"
                          variant="outline"
                          onClick={() => updateTags(toggle(mail.tags ?? [], t))}
                        >
                          {t} <X className="size-3" />
                        </Button>
                      ))}
                      {adding !== mail.id && (
                        <Button
                          variant="ghost"
                          size="xs"
                          leadingIcon={<Plus />}
                          onClick={() => {
                            type("");
                            add(mail.id);
                          }}
                        >
                          {w.addTag}
                        </Button>
                      )}
                    </div>
                    {adding === mail.id && (
                      <form
                        className="flex items-center gap-1"
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (tag.trim()) updateTags([...new Set([...(mail.tags ?? []), tag.trim()])]);
                        }}
                      >
                        <Input
                          autoFocus
                          aria-label={w.tags}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") add("");
                          }}
                          value={tag}
                          onValueChange={type}
                        />
                        <Button type="submit" disabled={!tag.trim() || busy} variant="outline">
                          {w.add}
                        </Button>
                      </form>
                    )}
                  </div>
                )}
              </PeoplePanel>
              {account && (
                <PeoplePanel
                  title={
                    <span className="flex items-center gap-2">
                      <Building className="size-5" />
                      {account.name}
                    </span>
                  }
                  subtitle={account.detail}
                >
                  <dl className="flex flex-wrap gap-1 rounded-xl bg-surface-sunken p-1">
                    {account.facts.map(([key, value]) => (
                      <div key={key} className="min-w-fit grow basis-0 p-2">
                        <dt className="text-xs text-ink-secondary">{key}</dt>
                        <dd className="text-sm font-medium tabular-nums">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="space-y-2">
                    <h4 className="text-xs text-ink-secondary">{w.recent}</h4>
                    {account.events.map(([action, date, Icon = FileText], i) => (
                      <p key={i} className="flex items-center gap-2 text-body">
                        <Icon className="size-4 shrink-0 text-ink-secondary" />
                        {action}
                        <span className="ml-auto text-xs text-ink-secondary">{date}</span>
                      </p>
                    ))}
                  </div>
                </PeoplePanel>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
