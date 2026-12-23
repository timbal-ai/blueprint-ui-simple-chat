import { useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { continueList, formatMarkdown, type FormatAction, type MarkdownSelection } from "./markdown-model";
import { RichTextToolbar } from "./rich-text-toolbar";
import { SegmentedControl } from "./segmented-control";
import "@/styles/field-parts.css";

export interface MarkdownEditorProps {
  label: string;
  value: string;
  onChange: (markdown: string) => void;
  onAsk?: (selection: string) => void;
  toolbar?: "full" | "compact";
}

export function MarkdownPreview({ value }: { value: string }) {
  return <div className="min-h-36 space-y-3 wrap-anywhere px-3 py-2 text-sm [&_blockquote]:border-l-2 [&_blockquote]:border-hairline [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-surface-sunken [&_code]:px-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:whitespace-pre-wrap [&_ul]:list-disc [&_ul]:pl-5">
    <Markdown skipHtml remarkPlugins={[remarkGfm]} urlTransform={url => safeHref(url) ?? ""}
      components={{
        h1: ({ children }) => <h2 className="text-heading font-medium">{children}</h2>,
        h2: ({ children }) => <h3 className="text-heading font-medium">{children}</h3>,
        h3: ({ children }) => <h4 className="font-medium">{children}</h4>,
        img: ({ alt }) => <span>{alt}</span>,
        a: ({ href, children }) => {
          const link = safeHref(href);
          return link ? <a href={safeHref(link) ?? undefined} target="_blank" rel="noopener noreferrer" className="underline">{children}</a> : <>{children}</>;
        },
      }}>{value}</Markdown>
    {!value.trim() && <span className="text-ink-tertiary">{words.parts.fields.editor.empty}</span>}
  </div>;
}

export function MarkdownEditor({ label, value, onChange, onAsk, toolbar = "compact" }: MarkdownEditorProps) {
  const t = words.parts.fields.editor;
  const [mode, setMode] = useState("write");
  const [past, setPast] = useState<MarkdownSelection[]>([]);
  const [future, setFuture] = useState<MarkdownSelection[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const selection = () => ({ value, start: input.current?.selectionStart ?? 0, end: input.current?.selectionEnd ?? 0 });
  function restore(next: MarkdownSelection) {
    onChange(next.value);
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(next.start, next.end);
    });
  }
  function record() {
    setPast([...past.slice(-99), selection()]);
    setFuture([]);
  }
  function history(redo: boolean) {
    const next = (redo ? future : past).at(-1);
    if (!next) return;
    setPast(redo ? [...past, selection()] : past.slice(0, -1));
    setFuture(redo ? future.slice(0, -1) : [...future, selection()]);
    restore(next);
  }
  function format(action: FormatAction) {
    record();
    restore(formatMarkdown(selection(), action));
  }
  return <div className="field-parts field-part form-field min-w-0 text-body">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline p-2">
      <SegmentedControl size="sm" aria-label={label} value={mode} onValueChange={setMode}
        options={[{ value: "write", label: t.write }, { value: "preview", label: t.preview }]} />
      {mode === "write" && <RichTextToolbar compact={toolbar === "compact"} onFormat={format}
        onUndo={past.length ? () => history(false) : undefined} onRedo={future.length ? () => history(true) : undefined}
        onAsk={onAsk && (() => { const { start, end } = selection(); onAsk(value.slice(start, end) || value); })} />}
    </div>
    {mode === "preview" ? <MarkdownPreview value={value} /> :
      <textarea className="block min-h-36 w-full resize-none px-3 py-3 text-ink" value={value} aria-label={label}
        placeholder={t.placeholder} ref={input} onChange={e => { record(); onChange(e.target.value); }}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing) return;
          if (e.ctrlKey || e.metaKey) {
            const key = e.key.toLowerCase();
            const action = ({ b: "bold", i: "italic", k: "link", "`": "code", "8": "list", "*": "list" } as const)[key];
            if (action) format(action);
            else if (key === "z") history(e.shiftKey);
            else return;
            e.preventDefault();
          } else if (e.key === "Enter" && !e.shiftKey) {
            const next = continueList(selection());
            if (next) { e.preventDefault(); record(); restore(next); }
          }
        }} />}
    <div className="px-3 pb-2 text-right text-xs tabular-nums text-ink-tertiary">{t.count(num(value.match(/\S+/g)?.length ?? 0))}</div>
  </div>;
}
