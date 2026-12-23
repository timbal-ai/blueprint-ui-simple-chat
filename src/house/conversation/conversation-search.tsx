import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { dateTime, num } from "@/house/format";
import { FieldSearch } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Input } from "@/stacks/ui/input";
import { Highlight } from "./find-lines";
import { matches, results, type Conversation } from "./model";

export interface ConversationSearchProps {
  conversations: readonly Conversation[];
  onOpen: (id:string, messageId:string | undefined, query:string) => void | Promise<void>;
  className?: string;
}

export function ConversationSearch({conversations,onOpen,className}: ConversationSearchProps) {
  const say = words.parts.talk.search;
  const [query,setQuery] = useState("");
  const [busy,setBusy] = useState(false);
  const found = results(conversations,query);
  const mark = (text:string) => <Highlight text={text} hits={matches(text,query)} />;
  async function open(index:number) {
    if (busy || !found[index]) return;
    const {thread,row} = found[index];
    setBusy(true);
    try { await onOpen(thread.id,row?.id,query.trim()); }
    catch { toast.error(words.confirm.failed); }
    finally { setBusy(false); }
  }
  return <section aria-label={say.find} className={cn("min-w-0 space-y-3 rounded-(--r-card) bg-card p-4 text-body wrap-anywhere text-ink shadow-(--shadow-surface) max-sm:[&_.form-line]:min-h-11!",className)}
    onKeyDown={event => {
      const targets = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("input,button[data-result]"));
      const index = targets.indexOf(event.target as HTMLElement);
      if (event.key === "Escape") { setQuery(""); targets[0]?.focus(); }
      if (event.key === "Enter" && !index && !event.nativeEvent.isComposing) { event.preventDefault(); void open(0); }
      if (index >= 0 && ["ArrowUp","ArrowDown"].includes(event.key)) {
        event.preventDefault();
        targets[index+(event.key === "ArrowDown" ? 1 : -1)]?.focus();
      }
    }}>
    <Input role="searchbox" clearable leadingIcon={<FieldSearch />} aria-label={say.find} placeholder={say.find} value={query} onValueChange={setQuery}
      trailing={<span role="status" className="text-xs text-ink-tertiary">{num(found.length)}</span>} />
    {!found.length && <p className="py-4 text-center text-ink-secondary">{say.empty}</p>}
    <div className="max-h-96 divide-y divide-hairline overflow-y-auto">
      {found.map(({thread,row,excerpt},i) => <button key={thread.id} data-result type="button" disabled={busy} onClick={() => void open(i)}
        className="flex w-full gap-3 rounded-xl p-3 text-left outline-none hover:bg-fill-hover focus-visible:inset-ring focus-visible:inset-ring-brand">
        <Avatar name={thread.customer} size="sm" />
        <span className="min-w-0 flex-1 space-y-1">
          <span className="flex flex-wrap justify-between gap-x-2"><span className="font-medium">{mark(thread.subject)}</span>
            {row?.at && Number.isFinite(Date.parse(row.at)) && <span className="text-xs text-ink-tertiary">{dateTime(row.at)}</span>}</span>
          <span className="block text-xs text-ink-secondary">{mark(thread.customer)} · {thread.channel}</span>
          {row && <span className="block">{row.role === "note" && `${words.parts.talk.viewer.note} · `}{row.speaker}: {mark(excerpt)}</span>}
        </span>
      </button>)}
    </div>
  </section>;
}
