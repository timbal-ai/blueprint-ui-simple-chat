import { useId, useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Select } from "@/house/controls/select";
import { dateTime, num } from "@/house/format";
import { Check, MessageSquare } from "@/house/icons";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { useFileAction, withUndo, type FilePiece, type Write } from "./actions";
import { Workspace } from "./workspace";

export interface Revision {
  id: string;
  date: string;
  author: string;
  paragraphs: readonly { id: string; text: string }[];
  reviewers?: readonly { name:string; approved:boolean }[];
}
export interface PinnedNote { id: string; paragraph: string; author: string; text: string; votes: number; mine: boolean }
export interface DocumentReviewProps extends FilePiece {
  current: Revision;
  history: readonly Revision[];
  /** Notes for the current revision only. */
  notes: readonly PinnedNote[];
  onComment: Write<{ version: string; paragraph: string; text: string }>;
  onReact: Write<{ id: string; agree: boolean }>;
  onRestore: Write<string>;
}

export function DocumentReview({ current, history, notes, onComment, onReact, onRestore, ...props }: DocumentReviewProps) {
  const { common, review: say } = words.work.files;
  const labels = words.parts.talk.review;
  const prefix = useId();
  const [version, setVersion] = useState("");
  const [drafts, setDrafts] = useState(new Map<string,string>());
  const [pin, setPin] = useState<string>();
  const { busy, run } = useFileAction();
  const old = history.find(item => item.id === version);
  const describe = (item: Revision) => `${item.author} · ${dateTime(item.date)}`;
  return (
    <Workspace {...props} busy={busy} meta={describe(current)}>
      {!!current.reviewers?.length && <div className="flex flex-wrap gap-x-5 gap-y-2">
        {current.reviewers.map(({name,approved},i) => <div key={i} className="flex items-center gap-2">
          <Avatar size="sm" name={name} />
          <div>{name}<div className="flex items-center gap-1 text-xs text-ink-secondary">
            {approved && <Check aria-hidden className="size-3" />}{approved ? labels.approved : labels.waiting}
          </div></div>
        </div>)}
      </div>}
      {!!history.length && <div className="flex flex-wrap items-center gap-3 border-t border-hairline pt-3">
        <span className="text-ink-secondary">{labels.history}</span>
        <div className="min-w-48 flex-1">
          <Select aria-label={say.compare} value={old?.id ?? ""} disabled={busy} onValueChange={setVersion}
            options={[{ value:"", label:say.current }, ...history.map(item => ({ value:item.id, label:describe(item) }))]} />
        </div>
        {old && <ConfirmButton title={say.ask} description={describe(old)} act={say.restore}
          onConfirm={() => run(async () => { await onRestore(old.id); setVersion(""); setPin(undefined); setDrafts(new Map()); }, true)} />}
      </div>}
      {old && <div className="grid gap-4 border-t border-hairline pt-4 @md:grid-cols-2">
        {[old,current].map(item => (
          <div key={item.id} className="space-y-3">
            <p className="text-xs text-ink-secondary">{item === current ? say.current : describe(item)}</p>
            {item.paragraphs.map(row => <p key={row.id} className={row.text !== (item === current ? old : current).paragraphs.find(other => other.id === row.id)?.text ? "border-l-2 border-brand pl-3" : undefined}>{row.text}</p>)}
          </div>
        ))}
      </div>}
      {!old && current.paragraphs.map(({id,text}, i) => {
        const draft = drafts.get(id) ?? "";
        return (
          <div key={id} className="space-y-2 border-t border-hairline pt-3">
            <div className="flex items-start gap-2">
              <p className="flex-1 pt-1 text-sm whitespace-pre-wrap">{text}
                {notes.map((note,n) => note.paragraph === id && <button key={note.id} type="button"
                  aria-label={`${say.note} ${num(n+1)}`} aria-controls={`${prefix}-${n}`}
                  className="ml-1 inline-flex size-6 items-center justify-center rounded-full bg-brand-tint text-xs font-medium text-brand outline-none focus-visible:ring-1 focus-visible:ring-brand focus-visible:ring-offset-2 max-sm:size-11"
                  onClick={() => document.getElementById(`${prefix}-${n}`)?.focus()}>{num(n+1)}</button>)}
              </p>
              <Button variant="ghost" aria-label={`${say.pin} ${num(i+1)}`} aria-expanded={pin === id} onClick={() => setPin(pin === id ? undefined : id)}><MessageSquare className="size-4" /></Button>
            </div>
            {notes.map((note,n) => note.paragraph === id && (
              <div key={note.id} id={`${prefix}-${n}`} tabIndex={-1} className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-sunken p-3 outline-none focus:ring-1 focus:ring-brand">
                <span className="text-xs font-medium text-brand">{num(n+1)}</span>
                <Avatar name={note.author} size="sm" />
                <div className="min-w-28 flex-1">
                  <p className="text-xs text-ink-secondary">{note.author}</p>{note.text}
                </div>
                <Button variant={note.mine ? "outline" : "ghost"} size="sm" aria-pressed={note.mine} onClick={() => run(async () => {
                  await onReact({id: note.id, agree: !note.mine});
                  withUndo(common.saved, () => run(() => onReact({id:note.id,agree:note.mine})));
                })}>{say.agree} · {num(note.votes)}</Button>
              </div>
            ))}
            {pin === id && <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-40 flex-1">
                <Input label={say.note} value={draft} onValueChange={value => setDrafts(new Map(drafts).set(id,value))} />
              </div>
              <ConfirmButton title={say.send} act={say.post} description={draft} disabled={!draft.trim()}
                onConfirm={() => run(async () => {
                  await onComment({version:current.id,paragraph:id,text:draft.trim()});
                  setDrafts(new Map(drafts).set(id,"")); setPin(undefined);
                }, true)} />
            </div>}
          </div>
        );
      })}
      {!current.paragraphs.length && !old && common.empty}
    </Workspace>
  );
}
