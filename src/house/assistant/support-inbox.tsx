import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { ConversationViewer, type Message } from "@/house/conversation/conversation-viewer";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Textarea } from "@/stacks/ui/textarea";
import { confirmAction } from "./actions";
import { Empty, Surface } from "./parts";

export interface SupportMail {
  id: string;
  subject: string;
  reason: string;
  customer: { name: string; email: string; detail: string };
  body: string;
  /** Full history, including the incoming message. Without it, body is the only message. */
  messages?: readonly Message[];
  channel?: string;
  draft: string;
}

export interface SupportInboxProps {
  label: string;
  groups: readonly { label: string; messages: readonly SupportMail[] }[];
  /** Remove the message from the queue on success. */
  onSend: (id: string, reply: string) => void | Promise<void>;
  className?: string;
}

export function SupportInbox({ label, groups, onSend, className }: SupportInboxProps) {
  const say = words.work.assistant.support;
  const [picked, pick] = useState<string>();
  const [drafts, edit] = useState(new Map<string, string>());
  const messages = groups.flatMap((group) => group.messages);
  const mail = messages.find(({ id }) => id === picked) ?? messages[0];
  const reply = mail && (drafts.get(mail.id) ?? mail.draft);
  return (
    <Surface label={label} className={className}>
      {!mail ? <Empty /> : <div className="grid gap-5 @2xl:grid-cols-3">
        <div className="max-h-96 min-w-0 space-y-4 overflow-y-auto @2xl:max-h-none">
          {groups.filter((group) => group.messages.length).map((group) => (
            <section key={group.label}>
              <h3 className="mb-2 flex justify-between text-xs font-medium text-ink-secondary">{group.label}<span>{num(group.messages.length)}</span></h3>
              {group.messages.map((message) => (
                <button key={message.id} type="button" aria-pressed={mail === message} onClick={() => pick(message.id)}
                  className="block min-h-11 w-full rounded-xl px-3 py-2 text-left outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus) aria-pressed:inset-ring aria-pressed:inset-ring-brand">
                  <span className="flex items-center gap-2"><Avatar name={message.customer.name} size="sm" /><span className="font-medium">{message.customer.name}</span></span>
                  <span className="mt-1 block">{message.subject}</span>
                  <span className="text-xs text-ink-secondary">{message.reason}</span>
                </button>
              ))}
            </section>
          ))}
        </div>
        <article className="min-w-0 space-y-4 border-hairline max-@2xl:border-t max-@2xl:pt-4 @2xl:col-span-2 @2xl:border-l @2xl:pl-5">
          <ConversationViewer embedded conversation={{
            id:mail.id, subject:mail.subject, customer:mail.customer.name, channel:mail.channel ?? words.parts.talk.viewer.email,
            messages:mail.messages?.length ? mail.messages : [{id:mail.id,speaker:mail.customer.name,role:"customer",text:mail.body}],
          }} facts={<div className="flex flex-wrap justify-between gap-2"><span>{mail.customer.email}</span><span>{mail.customer.detail}</span></div>} />
          <Textarea key={mail.id} label={say.reply} value={reply} minRows={4} onValueChange={(text) => edit(new Map(drafts).set(mail.id, text))} />
          <div className="flex justify-end">
            <ConfirmButton key={mail.id} act={say.send} title={say.ask(mail.customer.email)} disabled={!reply.trim()}
              onConfirm={() => confirmAction(async () => {
                await onSend(mail.id, reply.trim());
                edit((current) => { const next = new Map(current); next.delete(mail.id); return next; });
                toast.success(say.sent);
              })}>
              <p className="text-body whitespace-pre-wrap wrap-anywhere">{reply}</p>
            </ConfirmButton>
          </div>
        </article>
      </div>}
    </Surface>
  );
}
