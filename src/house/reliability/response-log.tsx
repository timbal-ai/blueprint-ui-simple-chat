import { RecordLink } from "@/lib/record-link";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ReliabilityBlock, Disclosure } from "./marks";
import { StatusBadge } from "@/house/state/status-badge";
import { Bell, Phone, Users } from "@/house/icons";
import { Button } from "@/stacks/ui/button";
import { num, time } from "@/house/format";
import { Check, MessageSquare, TriangleAlert, Layers } from "@/house/icons";
import { useState } from "react";
import { ConfirmButton, ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { ActivityTimeline, type ActivityEvent } from "@/house/record/activity-timeline";
import { Avatar } from "@/stacks/ui/avatar";
import { Textarea } from "@/stacks/ui/textarea";
import "@/styles/reliability-actions.css";
import { commit } from "./commit";

function Call({ name, onCall }: { name: string; onCall: () => void | Promise<void> }) {
  const [open, set] = useState(false);
  const t = words.work.reliability.cover;
  return (
    <>
      <GlyphButton aria-haspopup="dialog" aria-expanded={open} label={`${t.call} ${name}`} onClick={() => set(true)}>
        <Phone className="size-4" aria-hidden />
      </GlyphButton>
      <ConfirmDialog act={t.call} title={t.ask(name)} open={open} onClose={() => set(false)} onConfirm={() => commit(onCall)} />
    </>
  );
}

export interface DutySlot {
  role: string;
  detail: string;
  person: { id: string; name: string } | null;
}
export interface DutyRosterProps {
  label: string;
  slots: readonly DutySlot[];
  note?: string;
  pages?: string;
  schedule?: readonly { shift: string; name: string }[];
  onCall: (personId: string) => void | Promise<void>;
  className?: string;
}

/** In escalation order. A missing person is a gap, not an omitted row. */
export function DutyRoster({ label, slots, onCall, note, pages, schedule, className }: DutyRosterProps) {
  const t = words.work.reliability.cover;
  const m = words.work.reliability.monitor;
  const [opened, open] = useState(false);
  return (
    <ReliabilityBlock
      title={label}
      mark={<Users />}
      line={note}
      state={
        slots.length && slots.every((slot) => slot.person) ? (
          <StatusBadge tone="success">{m.covered}</StatusBadge>
        ) : (
          <StatusBadge tone="warning">{t.gap}</StatusBadge>
        )
      }
      className={className}
    >
      {!slots.length && <PanelEmpty>{t.gap}</PanelEmpty>}
      <ol className="grid gap-x-8 rounded-xl border border-hairline px-3 py-1 @xl:grid-cols-2">
        {slots.map(({ role, detail, person }, index) => (
          <li key={role} className="flex items-center gap-3 py-2">
            {person ? (
              <Avatar name={person.name} size="sm" />
            ) : (
              <span aria-hidden className="size-8 rounded-full border border-dashed border-warning" />
            )}
            <div className="min-w-0 flex-1 wrap-anywhere">
              <p className="text-xs text-ink-secondary">
                {role} · {detail}
              </p>
              <p className={index === 0 ? "text-2xl font-medium" : "text-sm font-medium"}>
                {person ? person.name : <span className="text-warning">{t.gap}</span>}
              </p>
            </div>
            {person && <Call key={person.id} name={person.name} onCall={() => onCall(person.id)} />}
          </li>
        ))}
      </ol>
      {pages && (
        <div className="flex justify-between gap-3">
          <span className="text-ink-secondary">{m.pages}</span>
          {pages}
        </div>
      )}
      {!!schedule?.length && (
        <div>
          <Button size="sm" variant="outline" aria-expanded={opened} onClick={() => open(!opened)}>
            {m.schedule}
          </Button>
          {opened && (
            <dl className="mt-3 divide-y divide-hairline">
              {schedule.map(({ shift, name }) => (
                <div key={shift} className="flex justify-between gap-2 py-2">
                  <dt>{shift}</dt>
                  <dd>{name}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </ReliabilityBlock>
  );
}

export interface ResponseLogProps {
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Link each event title to its own record. */
  rowHref?: (row: ActivityEvent) => string;
  label: string;
  severity: string;
  incident?: { id: string; summary: string; scope: string; open: number; closed: string; details: string; role: string; note: string };
  onCall?: () => void | Promise<void>;
  phase: string;
  commander: string;
  events: readonly ActivityEvent[];
  /** Post the update with the incident it belongs to. */
  onPost: (text: string, incidentId?: string) => void | Promise<void>;
  className?: string;
}

/** Key by incident so drafts never follow a change of incident. */
export function ResponseLog({ page, rowHref, label, severity, phase, commander, incident, onCall, events, onPost, className }: ResponseLogProps) {
  const [draft, edit] = useState("");
  const [writing, write] = useState(!incident);
  const [details, show] = useState(false);
  const { incident: t, monitor: m } = words.work.reliability;
  const ordered = [...events].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return (
    <ReliabilityBlock
      title={label}
      page={page}
      mark={<Bell />}
      line={incident?.note}
      state={
        incident && (
          <StatusBadge tone={incident.open ? "info" : "success"}>
            {m.open} · {num(incident.open)}
          </StatusBadge>
        )
      }
      className={className}
    >
      <div className="space-y-2 rounded-xl bg-surface-sunken p-3">
        {incident && <p className="text-2xl font-medium wrap-anywhere">{incident.summary}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone="warning">{severity}</StatusBadge>
          {incident?.id}
          <StatusBadge tone="info">{phase}</StatusBadge>
        </div>
        {incident && <p className="text-ink-secondary">{incident.scope}</p>}
      </div>
      <div className="flex items-center gap-2">
        <Avatar name={commander} size="sm" />
        <div className="flex-1">
          <p className="text-sm font-medium">{commander}</p>
          <p className="text-xs text-ink-secondary">{incident?.role ?? t.lead}</p>
        </div>
        {onCall && <Call name={commander} onCall={onCall} />}
      </div>
      {incident || rowHref ? (
        <ol className="rounded-xl border border-hairline px-3 py-2">
          {ordered.map((event) => {
            const Icon =
              event.kind === "alert"
                ? TriangleAlert
                : event.kind === "message"
                  ? MessageSquare
                  : event.kind === "done"
                    ? Check
                    : Layers;
            return (
              <li key={event.id} className="flex items-start gap-2 py-1.5">
                <time className="w-16 shrink-0 text-xs text-ink-secondary tabular-nums">{time(event.at)}</time>
                <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-secondary" />
                <div className="min-w-0 wrap-anywhere whitespace-pre-wrap">
                  {rowHref ? <RecordLink to={rowHref(event)} className="hover:underline">{event.title}</RecordLink> : event.title} {event.who && <span className="text-ink-secondary">· {event.who}</span>}
                  {event.body && <p>{event.body}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <ActivityTimeline label={label} events={ordered} />
      )}
      {incident && (
        <div className="flex flex-wrap justify-between gap-2">
          <span className="text-ink-secondary">{m.resolved}</span>
          {incident.closed}
        </div>
      )}
      {details && <p className="border-t border-hairline pt-3">{incident?.details}</p>}
      {writing && (
        <Textarea
          autoFocus={!!incident}
          aria-label={t.update}
          placeholder={t.update}
          value={draft}
          onValueChange={edit}
          minRows={2}
          counter={false}
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        {incident && (
          <span className="mr-auto">
            <Disclosure open={details} onChange={show} label={m.details} />
          </span>
        )}
        {!writing ? (
          <Button size="sm" onClick={() => write(true)}>
            {t.update}
          </Button>
        ) : (
          <>
            {incident && (
              <Button size="sm" variant="ghost" onClick={() => write(false)}>
                {m.cancel}
              </Button>
            )}
            <ConfirmButton
              act={t.post}
              title={t.ask(incident?.id ?? label)}
              disabled={!draft.trim()}
              onConfirm={async () => {
                await commit(() => onPost(draft.trim(), incident?.id));
                edit("");
                write(!incident);
              }}
            >
              <p className="text-body wrap-anywhere whitespace-pre-wrap">{draft.trim()}</p>
            </ConfirmButton>
          </>
        )}
      </div>
    </ReliabilityBlock>
  );
}
