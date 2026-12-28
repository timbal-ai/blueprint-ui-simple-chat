import { useRef, useState, type ReactNode } from "react";
import { Mail, MapPin, Phone, Plus, X } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Avatar, type AvatarStatus } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { CopyButton } from "@/stacks/ui/copy-button";
import { Input } from "@/stacks/ui/input";
import { recordFace, useRecordAction, type Action } from "./record-actions";

export interface ContactCardProps {
  name: string;
  /** What they are to this work: "Purchasing lead", "Owes €67,200 for 92 days". */
  role: string;
  company: string;
  logo?: ReactNode;
  status?: AvatarStatus;
  email: string;
  phone: string;
  location?: string;
  /** Their own clock, where it is not the reader's. */
  localTime?: string;
  /** With `onTagsChange`, the tags and the way to edit them. */
  tags?: readonly string[];
  onTagsChange?: Action<string[]>;
  onEmail: Action<string>;
  onCall: Action<string>;
  className?: string;
}

/** Who to reach and how: one person, their two ways in and where they are. */
export function ContactCard(p: ContactCardProps) {
  const t = words.parts.datagrid.contact;
  const reach = useRecordAction();
  const lines = [
    { icon: Mail, value: p.email },
    { icon: Phone, value: p.phone },
    ...(p.location ? [{ icon: MapPin, value: p.location, place: true }] : []),
  ];
  return <section aria-label={p.name} className={cn(recordFace, "max-w-sm space-y-4 p-5", p.className)}>
    <header className="flex items-center gap-3">
      <Avatar name={p.name} status={p.status} size="lg" />
      <div className="min-w-0"><h3 className="text-heading font-medium">{p.name}</h3>
        <p className="flex flex-wrap items-center gap-x-1 text-ink-secondary">{p.role} · {p.logo} {p.company}</p>
      </div>
    </header>
    <div className="grid grid-cols-2 gap-2">
      <Button disabled={reach.busy} leadingIcon={<Mail />} onClick={() => void reach.run(() => p.onEmail(p.email))}>{t.email}</Button>
      <Button disabled={reach.busy} variant="outline" leadingIcon={<Phone />} onClick={() => void reach.run(() => p.onCall(p.phone))}>{t.call}</Button>
    </div>
    <div className="divide-y divide-hairline border-t border-hairline">
      {lines.map(({ icon: Icon, value, ...line }) => (
        <div key={value} className="flex min-h-10 items-center gap-2 last:-mb-2">
          <Icon aria-hidden className="size-4 shrink-0 text-ink-secondary" /><span className="min-w-0 flex-1 truncate">{value}</span>
          {"place" in line ? p.localTime ? <span className="text-xs text-ink-secondary">{p.localTime} {t.local}</span> : null
            : <CopyButton value={value} aria-label={`${t.copy} ${value}`} className="-mr-2" />}
        </div>
      ))}
    </div>
    {p.tags && p.onTagsChange ? <Tags tags={p.tags} onChange={p.onTagsChange} /> : null}
  </section>;
}

function Tags({ tags, onChange }: { tags: readonly string[]; onChange: Action<string[]> }) {
  const t = words.parts.datagrid.contact;
  const [draft, setDraft] = useState<string | null>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const edit = useRecordAction();
  const tag = draft?.trim();
  const valid = tag && !tags.some(value => value.toLowerCase() === tag.toLowerCase());
  function close() {
    setDraft(null);
    requestAnimationFrame(() => trigger.current?.querySelector("button")?.focus({ preventScroll: true }));
  }
  async function change(next: string[]) {
    if (await edit.run(() => onChange(next), () => onChange([...tags]), t.saved)) close();
  }
  return <div ref={trigger} className="border-t border-hairline pt-4">
    <p className="mb-2 text-xs text-ink-secondary">{t.tags}</p>
    <div className="flex flex-wrap gap-2">
      {draft === null && <Button variant="outline" size="sm" leadingIcon={<Plus />} disabled={edit.busy} onClick={() => setDraft("")}>{t.add}</Button>}
      {tags.map(value => <Button key={value} size="sm" variant="outline" className="max-w-full" aria-label={`${t.remove} ${value}`}
        disabled={edit.busy} trailingIcon={<X />} onClick={() => void change(tags.filter(v => v !== value))}>{value}</Button>)}
    </div>
    {draft !== null && <form className="mt-3 flex items-center gap-2 max-sm:[&_.form-field]:min-h-11" onSubmit={event => {
      event.preventDefault();
      if (tag && valid) void change([...tags, tag]);
    }} onKeyDown={e => { if (e.key === "Escape" && !edit.busy) close(); }}>
      <div className="min-w-0 flex-1"><Input autoFocus aria-label={t.add} maxLength={32} value={draft} onValueChange={setDraft} disabled={edit.busy} /></div>
      <Button type="submit" disabled={!valid || edit.busy} aria-label={t.add} leadingIcon={<Plus />} />
      <Button type="button" disabled={edit.busy} variant="ghost" aria-label={words.controls.cancel} leadingIcon={<X />} onClick={close} />
    </form>}
  </div>;
}
