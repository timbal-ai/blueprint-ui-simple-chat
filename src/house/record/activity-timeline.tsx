import { useState, type ReactNode } from "react";

import { STATES, type StateId } from "@/app/states";
import { time, today as todayIso } from "@/house/format";
import { Check, File, Mail, MessageSquare, Pencil, Phone, Receipt, TriangleAlert } from "@/house/icons";
import { words } from "@/house/locale";
import type { Tone } from "@/house/state/define";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Textarea } from "@/stacks/ui/textarea";
import { Timeline, type TimelineEvent, type TimelineTone } from "@/stacks/ui/timeline";
import { toast } from "@/house/controls/toast";

import { dayOf, type ActivityEvent, type ActivityKind } from "./activity-timeline-model";

export type { ActivityEvent, ActivityKind } from "./activity-timeline-model";

export interface ActivityTimelineProps {
  /** What it is the history of, for assistive tech: "History of Marta Pons". */
  label: string;
  /** Newest first. */
  events: ActivityEvent[];
  /** Given, a box to leave a note sits above the history; it resolves once the note is kept. */
  onNote?: (text: string) => void | Promise<void>;
  /** The writer's name, when known. Omit it to leave the box without initials. */
  author?: string;
  /** Events shown before the fold ("Show 12 more"). */
  visible?: number;
  compact?: boolean;
  /** YYYY-MM-DD the labels count from (Today, Yesterday). */
  today?: string;
  className?: string;
}

const GLYPH: Record<ActivityKind, ReactNode> = {
  note: <MessageSquare />,
  change: <Pencil />,
  message: <Mail />,
  call: <Phone />,
  file: <File />,
  money: <Receipt />,
  alert: <TriangleAlert />,
  done: <Check />,
};

const TONE: Partial<Record<Tone, TimelineTone>> = { success: "success", warning: "warning", danger: "danger", info: "select" };

/**
 * A record's history, newest first, as the reference's timeline reads: a box to
 * leave a note on top, then each event on one rail under its day (Today,
 * Yesterday, a date), with its time, who did it and a quiet line, a glyph per
 * kind, files as chips. Only an event that is a state the record reached
 * takes a colour, from `src/app/states.ts`; the rest stay neutral. Older
 * events fold behind "Show more".
 *
 * It has no card of its own: it is the last section of a record's page.
 *
 * @avoid The steps of an agent's run: that is `trace-waterfall`.
 */
export function ActivityTimeline({ compact, label, events, onNote, author, visible = 8, today = todayIso(), className }: ActivityTimelineProps) {
  const [expanded, expand] = useState(false);
  if (compact && !onNote && events.length) return <div aria-label={label} className={cn("space-y-3",className)}>
    <ol>{events.slice(0,expanded ? undefined : visible).map(event=><li key={event.id} className="relative flex items-start gap-2 pb-3 last:pb-0">
      <span className="relative z-10 shrink-0">{event.who ? <Avatar name={event.who} size="xs" /> : <Check className="size-4" />}</span>
      <div className="min-w-0 flex-1"><span className="font-medium">{event.who}</span> {event.title} <time className="text-xs text-ink-secondary" dateTime={event.at}>· {event.at.startsWith(today) ? time(event.at) : dayOf(event.at,today)}</time>
        {event.body && <p className="mt-1 rounded-xl bg-surface-sunken px-3 py-2 text-xs">{event.body}</p>}
      </div></li>)}</ol>
    {events.length>visible && <Button size="sm" variant="ghost" onClick={()=>expand(!expanded)}>{expanded ? words.activity.less : words.activity.more(events.length-visible)}</Button>}
  </div>;
  const shown: TimelineEvent[] = events.map((event) => {
    const known = typeof event.state === "string" && event.state in STATES ? STATES[event.state as StateId] : undefined;
    const tone = TONE[(typeof event.state === "object" ? event.state : known)?.tone ?? "neutral"];
    return {
      id: event.id,
      day: dayOf(event.at, today),
      time: event.at.length > 10 ? time(event.at) : undefined,
      dateTime: event.at,
      title: event.title,
      body: [event.who, event.body].filter(Boolean).join(" · ") || undefined,
      icon: event.kind ? GLYPH[event.kind] : undefined,
      tone: tone ?? "neutral",
      attachments: event.files?.map((file) => ({ name: file.name, meta: file.meta, href: safeHref(file.href) ?? undefined })),
    };
  });

  return (
    <div className={cn("flex min-w-0 flex-col gap-5", className)}>
      {onNote ? <NoteBox onNote={onNote} author={author} /> : null}
      {shown.length > 0 ? (
        <Timeline aria-label={label} events={shown} visible={visible} moreLabel={words.activity.more} lessLabel={words.activity.less} className="max-w-none! wrap-anywhere" />
      ) : (
        <p className="text-body text-ink-tertiary">{words.activity.nothing}</p>
      )}
    </div>
  );
}

function NoteBox({ onNote, author }: { onNote: NonNullable<ActivityTimelineProps["onNote"]>; author?: string }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const post = async () => {
    const note = text.trim();
    if (!note || busy) return;
    setBusy(true);
    try {
      await onNote(note);
      setText("");
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div data-slot="note-composer" className="note-composer">
      <div className="flex items-start gap-2 p-3">
        {author?.trim() ? <Avatar name={author} size="sm" shape="square" className="mt-0.5" /> : null}
        <Textarea
          aria-label={words.activity.note}
          placeholder={words.activity.notePlaceholder}
          value={text}
          readOnly={busy}
          onValueChange={setText}
          minRows={2}
          counter={false}
          className="min-w-0 flex-1"
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
              event.preventDefault();
              void post();
            }
          }}
        />
      </div>
      <div className="note-composer-foot">
        <Button size="xs" variant="primary" disabled={!text.trim() || busy} loading={busy} onClick={() => void post()}>
          {words.activity.post}
        </Button>
      </div>
    </div>
  );
}
