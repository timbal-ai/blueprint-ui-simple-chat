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
  role: string;
  company: string;
  logo?: ReactNode;
  status?: AvatarStatus;
  email: string;
  phone: string;
  location: string;
  localTime: string;
  tags: readonly string[];
  onTagsChange: Action<string[]>;
  onEmail: Action<string>;
  onCall: Action<string>;
  className?: string;
}

export function ContactCard(p: ContactCardProps) {
  const t = words.parts.datagrid.contact;
  const [draft, setDraft] = useState<string | null>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const edit = useRecordAction();
  const reach = useRecordAction();
  const tag = draft?.trim();
  const valid = tag && !p.tags.some(value => value.toLowerCase() === tag.toLowerCase());
  function close() {
    setDraft(null);
    requestAnimationFrame(() => trigger.current?.querySelector("button")?.focus({ preventScroll: true }));
  }
  async function change(next: string[]) {
    if (await edit.run(() => p.onTagsChange(next), () => p.onTagsChange([...p.tags]), t.saved)) close();
  }
  return <section aria-label={p.name} className={cn(recordFace, "max-w-sm space-y-4 p-5", p.className)}>
    <header className="flex items-center gap-3">
      <Avatar name={p.name} status={p.status} size="lg" />
      <div><h3 className="text-heading font-medium">{p.name}</h3>
        <p className="flex flex-wrap items-center gap-x-1 text-ink-secondary">{p.role} · {p.logo} {p.company}</p>
      </div>
    </header>
    <div className="grid grid-cols-2 gap-2">
      <Button disabled={reach.busy} leadingIcon={<Mail />} onClick={() => void reach.run(() => p.onEmail(p.email))}>{t.email}</Button>
      <Button disabled={reach.busy} variant="outline" leadingIcon={<Phone />} onClick={() => void reach.run(() => p.onCall(p.phone))}>{t.call}</Button>
    </div>
    <div className="divide-y divide-hairline border-y border-hairline">
      {[p.email, p.phone, p.location].map((value, i) => {
        const Icon = [Mail, Phone, MapPin][i];
        return <div key={i} className="flex min-h-10 items-center gap-2">
          <Icon aria-hidden className="size-4 shrink-0 text-ink-secondary" /><span className="flex-1">{value}</span>
          {i === 2 ? <span className="text-xs text-ink-secondary">{p.localTime} {t.local}</span>
            : <CopyButton value={value} aria-label={`${t.copy} ${value}`} className="-mr-2" />}
        </div>;
      })}
    </div>
    <div ref={trigger}>
      <p className="mb-2 text-xs text-ink-secondary">{t.tags}</p>
      <div className="flex flex-wrap gap-2">
        {draft === null && <Button variant="outline" size="sm" leadingIcon={<Plus />} disabled={edit.busy} onClick={() => setDraft("")}>{t.add}</Button>}
        {p.tags.map(value => <Button key={value} size="sm" variant="outline" className="max-w-full" aria-label={`${t.remove} ${value}`}
          disabled={edit.busy} trailingIcon={<X />} onClick={() => void change(p.tags.filter(v => v !== value))}>{value}</Button>)}
      </div>
      {draft !== null && <form className="mt-3 flex items-center gap-2 max-sm:[&_.form-field]:min-h-11" onSubmit={event => {
        event.preventDefault();
        if (tag && valid) void change([...p.tags, tag]);
      }} onKeyDown={e => { if (e.key === "Escape" && !edit.busy) close(); }}>
        <div className="min-w-0 flex-1"><Input autoFocus aria-label={t.add} maxLength={32} value={draft} onValueChange={setDraft} disabled={edit.busy} /></div>
        <Button type="submit" disabled={!valid || edit.busy} aria-label={t.add} leadingIcon={<Plus />} />
        <Button type="button" disabled={edit.busy} variant="ghost" aria-label={words.controls.cancel} leadingIcon={<X />} onClick={close} />
      </form>}
    </div>
  </section>;
}
