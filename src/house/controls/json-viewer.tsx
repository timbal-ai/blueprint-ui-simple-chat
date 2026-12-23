import { useEffect, useMemo, useRef, useState } from "react";

import { num } from "@/house/format";
import { Check, CopySheets, FieldChevron, FieldSearch, X } from "@/house/icons";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";

import { jsonEntries, jsonMove, jsonView, type JsonEntry, type JsonValue } from "./json-tree";
import "@/styles/json-viewer.css";

export type { JsonValue } from "./json-tree";

interface JsonViewerProps {
  data: JsonValue;
  title?: string;
  maxHeight?: number;
  className?: string;
}

function JsonPreview({ value, size, open }: Pick<JsonEntry, "value" | "size"> & { open?: boolean }) {
  if (size !== undefined) {
    const array = Array.isArray(value);
    const bracket = array ? (open ? "[" : "[…]") : (open ? "{" : "{…}");
    const unit = array ? words.figureControls.items(size) : words.figureControls.keys(size);
    return <span className="text-ink-tertiary">{bracket} <span className="text-xs leading-normal">{num(size)} {unit}</span></span>;
  }
  // Scalar values are literal JSON, including the decimal point regardless of the UI locale.
  return <span data-json-type={value === null ? "null" : typeof value}>{typeof value === "string" ? `"${value}"` : String(value)}</span>;
}

export function JsonViewer({ data, title, maxHeight, className }: JsonViewerProps) {
  const text = words.figureControls;
  const entries = useMemo(() => jsonEntries(data), [data]);
  const branches = entries.filter((entry) => entry.size !== undefined);
  const [expanded, setExpanded] = useState(() => new Set(branches.filter((entry) => !entry.depth).map((entry) => entry.path)));
  const [filter, setFilter] = useState("");
  const [selection, setSelection] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const tree = useRef<HTMLDivElement>(null);

  const { rows, matches, query } = jsonView(entries, expanded, filter);
  const active = rows.find((entry) => entry.path === selection) ?? rows[0];
  const all = branches.length > 0 && branches.every((entry) => expanded.has(entry.path));
  const kind = active?.value === null ? "null" : Array.isArray(active?.value) ? "array" : typeof active?.value;

  useEffect(() => {
    if (copied === null) return;
    const clear = setTimeout(() => setCopied(null), 1500);
    return () => clearTimeout(clear);
  }, [copied]);

  async function copy(path: string) {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(path);
    } catch {
      setCopied("");
    }
  }

  function toggle(path: string) {
    setExpanded((prior) => {
      const next = new Set(prior);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  return (
    <section className={cn("json-viewer w-full max-w-xl overflow-hidden rounded-2xl bg-card text-body text-ink", className)}>
      <header>
        {title && <h3 className="min-w-0 flex-1 truncate font-mono font-medium">{title}</h3>}
        <div className="flex items-center gap-2">
          <div className="json-search" data-slot="search-field" data-size="sm">
            <FieldSearch aria-hidden className="size-4 shrink-0" />
            <input
              ref={search}
              type="search"
              aria-label={text.search}
              placeholder={text.search}
              value={filter}
              onChange={(event) => setFilter(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setFilter("");
              }}
              className="h-full min-w-0 flex-1 text-ink outline-none placeholder:text-ink-tertiary"
            />
            {filter && (
              <button type="button" aria-label={text.clear} onClick={() => { setFilter(""); search.current?.focus(); }}>
                <X className="size-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            className="json-toggle h-8 shrink-0 rounded-full px-3 font-medium"
            aria-pressed={all}
            onClick={() => setExpanded(new Set(all ? [] : branches.map((entry) => entry.path)))}
          >
            {all ? text.collapse : text.expand}
          </button>
        </div>
      </header>
      <SideScroll y role="tree" aria-label={title || text.json} ref={tree} className="p-2 font-mono" style={{ maxHeight }}>
        {rows.map((row, i) => {
          const { open, path, depth, key, at } = row;
          const selected = row === active;
          return (
            <div
              key={path}
              role="treeitem"
              tabIndex={selected ? 0 : -1}
              aria-selected={selected}
              aria-expanded={open}
              aria-level={depth + 1}
              className="json-entry"
              style={{ paddingLeft: 4 + depth * 16, opacity: row.faint ? 0.45 : 1 }}
              onFocus={() => setSelection(path)}
              onClick={(event) => {
                event.currentTarget.focus();
                if (open !== undefined) toggle(path);
              }}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if ((event.metaKey || event.ctrlKey) && event.key === "c" && !window.getSelection()?.toString()) {
                  event.preventDefault();
                  void copy(path);
                  return;
                }
                const move = jsonMove(rows, i, event.key);
                if (move === undefined) return;
                event.preventDefault();
                if (move === "toggle") toggle(path);
                else (tree.current?.children[move] as HTMLElement | undefined)?.focus();
              }}
            >
              {depth > 0 && <span aria-hidden className="json-guides" style={{ width: depth * 16 }} />}
              <span className="grid size-5 shrink-0 place-items-center text-ink-tertiary">
                {open !== undefined && <FieldChevron className={cn("size-4", !open && "-rotate-90")} aria-hidden />}
              </span>
              <span className="flex min-w-0 flex-1 gap-1.5">
                <span className={cn("shrink-0 whitespace-nowrap", row.index && "text-ink-tertiary")}>
                  {at < 0 ? key : <>{key.slice(0, at)}<mark>{key.slice(at, at + query.length)}</mark>{key.slice(at + query.length)}</>}
                  <span className="text-ink-tertiary">:</span>
                </span>
                <span className="truncate"><JsonPreview value={row.value} size={row.size} /></span>
              </span>
              <button
                type="button"
                tabIndex={-1}
                className="text-ink-secondary"
                aria-label={text.copy(path)}
                onClick={(event) => { event.stopPropagation(); void copy(path); }}
              >
                {copied === path ? <Check className="json-check size-4" /> : <CopySheets className="size-4" />}
              </button>
            </div>
          );
        })}
        {query && !matches && <p className="py-4 text-center font-sans text-ink-tertiary">{text.noMatch(filter)}</p>}
      </SideScroll>
      <footer className="flex items-center gap-2 text-xs leading-normal text-ink-tertiary">
        <code className="flex-1 truncate text-ink-secondary">
          {active ? <>{active.path}<span className="font-sans text-ink-tertiary"> · {kind}</span></> : text.pick}
        </code>
        <span aria-live="polite" className="tabular-nums">{query ? `${num(matches)} ${text.matches(matches)}` : `${num(entries.length)} ${text.keys(entries.length)}`}</span>
      </footer>
      <span className="sr-only" role="status">{copied === null ? null : copied ? text.copied(copied) : text.copyFailed}</span>
    </section>
  );
}
