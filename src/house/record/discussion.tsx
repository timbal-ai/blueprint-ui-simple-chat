import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { GlyphButton } from "@/house/controls/glyph-button";
import { toast } from "@/house/controls/toast";
import { useAnchor } from "@/house/controls/use-anchor";
import { num } from "@/house/format";
import { ArrowUp, AtSign, Check, Copy, MessageSquare, MoreHorizontal, SmilePlus, UndoArrow } from "@/house/icons";
import { words } from "@/house/locale";
import { AnchoredPanel } from "@/house/overlay/panel";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Input } from "@/stacks/ui/input";
import { mentionAt, splitMentions, type Reaction } from "./discussion-model";
import { useRecordAction, type Action } from "./record-actions";
import { RecordMenu } from "./record-menu";

export type { Reaction } from "./discussion-model";
export interface DiscussionComment {
  id: string;
  author: string;
  time: string;
  text: string;
  reactions?: readonly Reaction[];
}
export interface DiscussionProps {
  comments: readonly DiscussionComment[];
  people?: readonly string[];
  viewer?: string;
  title?: string;
  placeholder?: string;
  resolved?: boolean;
  resolvedBy?: string;
  onResolve?: Action<boolean>;
  onReact?: (commentId: string, emoji: string) => void | Promise<void>;
  onReply?: (text: string, id: string) => void | Promise<void>;
  /** Supply a reversal for immediate posting. Otherwise the sender confirms. */
  onUndoReply?: Action<string>;
  onRestoreReply?: (comment: DiscussionComment, index: number) => void | Promise<void>;
  draft?: string;
  onDraftChange?: (text: string) => void;
  className?: string;
}
const t = words.parts.datagrid.thread;
const emoji = ["👍", "❤️", "👏", "👀", "🎉", "✅", "💡", "🙌"];

function Reactions({ comment, onReact }: { comment: DiscussionComment; onReact: DiscussionProps["onReact"] }) {
  const { run, busy } = useRecordAction();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() { setOpen(false); trigger.current?.focus({ preventScroll: true }); }
  function react(symbol: string) {
    if (open) close();
    if (onReact) void run(() => onReact(comment.id, symbol), () => onReact(comment.id, symbol), symbol);
  }
  return <div className="mt-1.5 flex flex-wrap items-center gap-1">
    {comment.reactions?.map(r => <button key={r.emoji} type="button" disabled={busy || !onReact} aria-pressed={!!r.mine}
      className="min-h-7 rounded-full border border-hairline px-2 text-xs tabular-nums hover:bg-fill aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:text-brand-ink max-sm:min-h-11 max-sm:min-w-11"
      onClick={() => react(r.emoji)}>{r.emoji} {num(r.count)}</button>)}
    {onReact && <GlyphButton ref={trigger} label={t.react} size="xs" variant="ghost" disabled={busy} className="max-sm:size-11!"
      aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}><SmilePlus /></GlyphButton>}
    <AnchoredPanel anchor={trigger} open={open} close={close} label={t.react} width={312}>
    <div className="p-1"
      onKeyDown={e => {
        if (e.key === "Escape") close();
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          const buttons = [...e.currentTarget.querySelectorAll("button")];
          const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
          buttons[(buttons.indexOf(e.target as HTMLButtonElement) + step + buttons.length) % buttons.length].focus();
        }
      }}>
      <div className="grid grid-cols-4 justify-items-center sm:grid-cols-8">
        {emoji.map((symbol, i) => <button key={symbol} autoFocus={!i} type="button" onClick={() => react(symbol)}
          className="size-9 rounded-full text-title hover:bg-fill max-sm:size-11">{symbol}</button>)}
      </div>
    </div>
    </AnchoredPanel>
  </div>;
}

export function Discussion({ comments, people = [], title = t.title, placeholder = t.reply, viewer, resolved, resolvedBy,
  onResolve, onReact, onReply, onUndoReply, onRestoreReply, draft, onDraftChange, className }: DiscussionProps) {
  const [local, setLocal] = useState("");
  const text = draft ?? local;
  const change = (value: string) => { setLocal(value); onDraftChange?.(value); };
  const [expanded, setExpanded] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const [index, setIndex] = useState(0);
  const editor = useRef<HTMLTextAreaElement>(null);
  const listId = useId();
  const resolution = useRecordAction();
  const post = useRecordAction();
  const removal = useRecordAction();
  const mention = cursor < 0 ? null : mentionAt(text, cursor);
  const phone = useMediaQuery("(max-width: 639px)");
  const [search, setSearch] = useState("");
  const matches = mention ? people.filter(name => name.toLocaleLowerCase().includes(phone ? search.toLocaleLowerCase() : mention.query)).slice(0, phone ? people.length : 5) : [];
  const anchor = useAnchor(!phone && !!mention && !!people.length, () => setCursor(-1));
  const allNames = [...new Set([...people, ...comments.map(c => c.author)])];
  function insert(name: string, replace = false) {
    const end = replace ? cursor : editor.current?.selectionEnd ?? text.length;
    const start = replace && mention ? mention.start : editor.current?.selectionStart ?? end;
    const prefix = text.slice(0, start);
    const next = `${prefix}${/\S$/.test(prefix) ? " " : ""}@${name}${name ? " " : ""}`;
    change(next + text.slice(end));
    setSearch("");
    setIndex(0);
    requestAnimationFrame(() => {
      editor.current?.focus();
      editor.current?.setSelectionRange(next.length, next.length);
      setCursor(name ? -1 : next.length);
    });
  }
  async function send() {
    if (!text.trim() || !onReply || post.busy) return;
    const id = crypto.randomUUID();
    const ok = await post.run(() => onReply(text.trim(), id), onUndoReply ? () => onUndoReply(id) : undefined, t.sent);
    if (ok) { change(""); setCursor(-1); }
    setConfirm(false);
  }
  function submit() { if (text.trim()) { if (onUndoReply) void send(); else setConfirm(true); } }
  const collapsed = resolved && !expanded;
  return <section className={cn("min-w-0 space-y-5 text-body text-ink wrap-anywhere", className)}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="flex items-center gap-1.5 text-heading font-medium"><MessageSquare className="size-4" />{title}</h3>
      {onResolve && <button type="button" disabled={resolution.busy} className="flex min-h-7 items-center gap-1 rounded-full border border-hairline px-3 text-xs font-medium hover:bg-fill max-sm:min-h-11"
        onClick={() => { setExpanded(false); void resolution.run(() => onResolve(!resolved), () => onResolve(!!resolved), resolved ? t.reopened : t.resolved); }}>
        {resolved ? <UndoArrow className="size-3.5" /> : <Check className="size-3.5" />}{resolved ? t.reopen : t.resolve}</button>}
    </div>
    {!comments.length && <p className="text-ink-secondary">{t.empty}</p>}
    {(collapsed ? comments.slice(0, 1) : comments).map(c => <article key={c.id} className="group/comment relative -mx-2 flex gap-2.5 rounded-xl px-2 py-1 hover:bg-surface-sunken">
      <Avatar name={c.author} size="xs" className="shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 pr-14 max-sm:min-h-9 max-sm:pr-20"><strong className="text-sm font-medium">{c.author}</strong><span className="text-xs text-ink-secondary">{c.time}</span></div>
        <p className="mt-0.5 whitespace-pre-wrap text-sm">{splitMentions(c.text, allNames).map((part, i) => part.mention ? <span key={i} className="text-brand-ink">{part.value}</span> : part.value)}</p>
        <Reactions comment={c} onReact={onReact} />
      </div>
      <div className="absolute -top-2 right-0 flex rounded-full bg-card focus-within:opacity-100 group-hover/comment:opacity-100 sm:opacity-0">
        {onReply && !resolved && <GlyphButton size="xs" variant="ghost" className="max-sm:size-11!" label={`${t.reply}: ${c.author}`} onClick={() => insert(c.author)}><UndoArrow /></GlyphButton>}
        <RecordMenu label={t.more} className="action-menu" align="end" trigger={<MoreHorizontal />} glyphLabel={t.more} triggerClassName="size-7!"
          groups={[{ items: [{ id: "copy", icon: <Copy className="size-4" />, label: t.copy, onSelect: async () => {
            try { await navigator.clipboard.writeText(c.text); toast.success(t.copied); } catch { toast.error(words.confirm.failed); }
          } }, ...(viewer === c.author && onUndoReply && onRestoreReply ? [{
            id: "remove", label: words.parts.datagrid.comment.remove, destructive: true, disabled: removal.busy,
            onSelect: () => void removal.run(() => onUndoReply(c.id), () => onRestoreReply(c, comments.indexOf(c)), words.parts.datagrid.comment.removed),
          }] : [])] }]} />
      </div>
    </article>)}
    {resolved && <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
      {comments.length > 1 && <button type="button" className="flex items-center gap-2 font-medium text-ink hover:underline max-sm:min-h-11" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <span className="flex -space-x-1">{comments.slice(1, 4).map(c => <Avatar key={c.id} name={c.author} size="xs" />)}</span>
        {expanded ? t.hide : `${t.replies} (${num(comments.length - 1)})`}</button>}{t.resolved}{resolvedBy && ` · ${resolvedBy}`}
    </div>}
    {onReply && !resolved && <div className="flex gap-2.5">
      {viewer && <Avatar name={viewer} size="xs" className="mt-1 shrink-0" />}
      <div className="min-w-0 flex-1 rounded-2xl border border-hairline bg-card p-2 focus-within:border-brand">
        <textarea ref={editor} rows={1} aria-label={placeholder} placeholder={placeholder} value={text} disabled={post.busy}
          aria-autocomplete="list" aria-controls={!phone && mention ? listId : undefined} aria-activedescendant={!phone && matches[index] ? `${listId}-${index}` : undefined}
          className="block max-h-44 min-h-8 w-full resize-none bg-transparent px-1.5 py-1 text-sm outline-none [field-sizing:content]"
          onChange={e => { change(e.target.value); setCursor(e.target.selectionStart); setSearch(""); setIndex(0); }}
          onKeyDown={e => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); }
            else if (mention && e.key === "Escape") { e.stopPropagation(); setCursor(-1); }
            else if (matches.length && ["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); setIndex((index + (e.key === "ArrowUp" ? -1 : 1) + matches.length) % matches.length); }
            else if (matches[index] && e.key === "Enter") { e.preventDefault(); insert(matches[index], true); }
            else if (["ArrowLeft", "ArrowRight", "Tab", "Home", "End"].includes(e.key)) setCursor(-1);
          }} />
        <div className="flex items-center justify-between">
          {!!people.length && <GlyphButton ref={anchor.trigger} size="xs" variant="ghost" disabled={post.busy} className="max-sm:size-11!" label={t.mention} onClick={() => insert("")}><AtSign /></GlyphButton>}
          <span className="ml-auto"><GlyphButton size="xs" variant={text.trim() ? "solid" : "outline"} label={t.send} disabled={!text.trim() || post.busy} onClick={submit} className="max-sm:size-11!"><ArrowUp /></GlyphButton></span>
        </div>
        {phone && <AnchoredPanel anchor={anchor.trigger} open={!!mention && !!people.length} close={() => setCursor(-1)} label={t.mention}>
          <div className="mb-2 px-2"><Input aria-label={t.mention} placeholder={t.mention} value={search} onChange={e => setSearch(e.target.value)} /></div>
          {matches.map(name => <button key={name} type="button" className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm hover:bg-fill"
            onClick={() => insert(name, true)}><Avatar name={name} size="xs" />{name}</button>)}
          {!matches.length && <p className="p-3 text-body text-ink-secondary">{t.noMatch}</p>}
        </AnchoredPanel>}
        {anchor.mounted && createPortal(<div ref={anchor.popup} id={listId} style={anchor.style} data-state={anchor.state} data-side={anchor.side}
          className="menu-card menu-pop z-50 w-56 overflow-y-auto p-1" inert={!mention} role="listbox" aria-label={t.mention}>
          {matches.map((name, i) => <button key={name} type="button" role="option" id={`${listId}-${i}`} aria-selected={index === i} tabIndex={-1} className="menu-row w-full max-sm:min-h-11" data-active={index === i || undefined}
            onMouseDown={e => e.preventDefault()} onClick={() => insert(name, true)}><Avatar name={name} size="xs" />{name}</button>)}
          {!matches.length && <p className="p-2 text-xs text-ink-secondary">{t.noMatch}</p>}
        </div>, anchor.host ?? document.body)}
      </div>
      <ConfirmDialog open={confirm} title={t.confirm} act={t.send} description={text} onClose={() => setConfirm(false)} onConfirm={send} />
    </div>}
  </section>;
}
