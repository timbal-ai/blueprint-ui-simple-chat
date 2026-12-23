import type { ReactNode } from "react";
import { dayMonthYear, time, today } from "@/house/format";
import { Lock, Paperclip } from "@/house/icons";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { FindLines } from "./find-lines";
import type { Conversation } from "./model";

export type { Conversation, Message } from "./model";
export interface ConversationViewerProps {
  conversation: Conversation;
  facts?: ReactNode;
  initialQuery?: string;
  initialId?: string;
  embedded?: boolean;
  className?: string;
}

export function ConversationViewer({conversation, facts, initialQuery, initialId, embedded, className}: ConversationViewerProps) {
  const say = words.parts.talk.viewer;
  const { customer, channel, subject, messages } = conversation;
  const dates = messages.map(row => row.at && Number.isFinite(Date.parse(row.at)) ? today(new Date(row.at)) : undefined);
  return <section aria-label={subject} className={cn("min-w-0 space-y-3 text-body wrap-anywhere text-ink max-sm:[&_.form-line]:min-h-11!", !embedded && "rounded-(--r-card) bg-card p-4 shadow-(--shadow-surface)", className)}>
    <header className="flex items-center gap-3">
      <Avatar name={customer} size="md" />
      <div className="min-w-0 flex-1">
        <h3 className="text-heading font-medium">{subject}</h3>
        <p className="text-ink-secondary">{customer} · {channel}</p>
      </div>
    </header>
    {facts && <div className="border-y border-hairline py-2 text-xs text-ink-secondary">{facts}</div>}
    {!messages.length ? <p>{say.empty}</p> :
      <FindLines key={conversation.id} label={say.find} rows={messages} initialQuery={initialQuery} initialId={initialId}>
        {(row,i,text) => <div key={row.id}>
          {dates[i] && dates[i] !== dates[i-1] && <div className="flex items-center gap-3 py-2 text-xs text-ink-tertiary">
            <span className="h-px flex-1 bg-hairline" />{dayMonthYear(dates[i])}<span className="h-px flex-1 bg-hairline" />
          </div>}
          <div className={cn("flex gap-3 py-2",row.role === "note" && "ml-2 rounded-xl bg-surface-sunken px-3")}>
            {row.role === "note" ? <Lock aria-hidden className="mt-1 size-4 shrink-0 text-icon-muted" /> : <Avatar size="sm" name={row.speaker} />}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-medium">{row.speaker}</span>
                {row.role === "note" || row.role === "assistant" ? <span className="text-xs text-ink-secondary">{say[row.role]}</span> : null}
                {dates[i] && <time className="text-xs text-ink-tertiary" dateTime={row.at}>{time(row.at)}</time>}
              </div>
              <p className="text-sm whitespace-pre-wrap">{text}</p>
              {row.attachments?.map(({name,href},j) => {
                const safeLink = safeHref(href);
                return safeLink ? <a key={j} className="flex min-h-11 w-fit items-center gap-2 text-brand hover:underline sm:min-h-7" href={safeLink} target="_blank" rel="noopener noreferrer"><Paperclip aria-hidden className="size-4 shrink-0" />{name}</a> : <p key={j}>{name}</p>;
              })}
            </div>
          </div>
        </div>}
      </FindLines>}
  </section>;
}
