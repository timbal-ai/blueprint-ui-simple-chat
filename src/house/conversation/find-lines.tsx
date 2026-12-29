import { useEffect, useRef, useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { ChevronDown, ChevronUp, FieldSearch } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { matches } from "./model";

export function Highlight({text, hits, current}: {text: string; hits: ReturnType<typeof matches>; current?: number}) {
  if (!hits.length) return text;
  return <>{hits.map(({start,end},i) => <span key={start}>
    {text.slice(hits[i-1]?.end ?? 0,start)}
    <mark data-active={current === i || undefined} className={current === i ? "rounded bg-brand-tint text-ink ring-1 ring-brand" : "rounded bg-fill text-ink underline decoration-brand"}>{text.slice(start,end)}</mark>
  </span>)}{text.slice(hits[hits.length-1].end)}</>;
}

/** Up to here the eye finds a line sooner than the hand types a word. */
const READ_AT_ONCE = 12;

export function FindLines<T extends {text: string; id: string}>({rows, label, children, initialQuery = "", initialId}: {
  rows: readonly T[]; label: string; initialQuery?: string; initialId?: string;
  children: (row:T, index:number, text:ReactNode) => ReactNode;
}) {
  const say = words.parts.talk.viewer;
  const [query,setQuery] = useState(initialQuery);
  const [index,setIndex] = useState(() => {
    const i = rows.findIndex(row => row.id === initialId);
    return i > 0 ? rows.slice(0,i).reduce((n,row) => n+matches(row.text,initialQuery).length,0) : 0;
  });
  const viewport = useRef<HTMLDivElement>(null);
  let total = 0;
  const lines = rows.map(row => {
    const start = total;
    const hits = matches(row.text,query);
    total += hits.length;
    return {row,start,hits};
  });
  const current = total ? index % total : 0;
  const move = (by:number) => { if (total) setIndex((current+by+total)%total); };
  const change = (value:string) => { setQuery(value); setIndex(0); };
  useEffect(() => {
    const box = viewport.current;
    const hit = box?.querySelector("mark[data-active]");
    if (box && hit) box.scrollTop += hit.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight/2;
  },[query,current,total]);
  return <>
    {rows.length > READ_AT_ONCE || initialQuery ? <div className="flex flex-wrap items-center gap-1">
      <div className="min-w-32 flex-1">
        <Input role="searchbox" clearable leadingIcon={<FieldSearch />} placeholder={label} aria-label={label} value={query} onValueChange={change}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape") change("");
            if (["Enter","ArrowUp","ArrowDown"].includes(event.key)) {
              event.preventDefault();
              move(event.shiftKey || event.key === "ArrowUp" ? -1 : 1);
            }
          }} />
      </div>
      {query.trim() && <div className="flex items-center gap-1">
        <span role="status" className="px-1 text-xs text-ink-secondary tabular-nums">{total ? `${num(current+1)}/${num(total)}` : say.missing}</span>
        {!!total && [ChevronUp,ChevronDown].map((Icon,i) => <Button key={i} variant="ghost" className="size-11! p-0! sm:size-8!" aria-label={i ? say.next : say.previous} onClick={() => move(i ? 1 : -1)}><Icon className="size-4" /></Button>)}
      </div>}
    </div> : null}
    <div ref={viewport} data-lines className="-mx-2 max-h-128 space-y-1 overflow-y-auto overscroll-contain px-2 py-1">
      {lines.map(({row,hits,start},i) => children(row,i,<Highlight text={row.text} hits={hits} current={current-start} />))}
    </div>
  </>;
}
