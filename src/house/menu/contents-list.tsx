import { motion, useReducedMotion } from "motion/react";
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Select } from "@/house/controls/select";
import { num } from "@/house/format";
import { ChevronDown, ChevronRight, List } from "@/house/icons";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { LaunchMenu } from "./launch-menu";
import { moveFocus, outline, type Heading } from "./moving";

/** A bounded reader. Stable heading IDs may be supplied for deep links. */
export function ContentsList({ children, depth = 3, adjustable = false }: {
  children: ReactNode; depth?: 1 | 2 | 3; adjustable?: boolean;
}) {
  const say = words.parts.moving.contents;
  const base = useId();
  const reduced = useReducedMotion();
  const pane = useRef<HTMLElement>(null);
  const serial = useRef(0);
  const [narrow, setNarrow] = useState(false);
  const [rows, setRows] = useState<Heading[]>([]);
  const [current, setCurrent] = useState("");
  const [closed, setClosed] = useState<string[]>([]);
  const [limit, setLimit] = useState<number>(depth);
  useLayoutEffect(() => {
    const root = pane.current!;
    let nodes: HTMLElement[] = [];
    function track() {
      const edge = root.getBoundingClientRect().top + 18;
      const atEnd = root.scrollTop > 0 && root.scrollHeight - root.clientHeight - root.scrollTop < 1;
      let index = nodes.length - 1;
      while (!atEnd && index > 0 && nodes[index].getBoundingClientRect().top > edge) index--;
      setCurrent(nodes[index]?.id ?? "");
    }
    function scan() {
      nodes = Array.from(root.querySelectorAll<HTMLElement>("h1,h2,h3,h4,h5,h6"));
      const min = Math.min(...nodes.map(node => Number(node.tagName[1])));
      setRows(nodes.map(node => {
        if (!node.id) node.id = `${base}-${++serial.current}`;
        return { id: node.id, label: node.textContent ?? "", level: Number(node.tagName[1]) - min + 1 };
      }));
      track();
    }
    scan();
    const observer = new MutationObserver(scan);
    observer.observe(root, { childList: true, characterData: true, subtree: true });
    const resize = new ResizeObserver(() => { setNarrow(root.parentElement!.clientWidth < 600); track(); });
    resize.observe(root.parentElement!);
    root.addEventListener("scroll", track);
    return () => { observer.disconnect(); resize.disconnect(); root.removeEventListener("scroll", track); };
  }, [base]);
  const { visible, active } = outline(rows, limit, closed, current);
  function jump(id: string) {
    const root = pane.current!;
    const target = document.getElementById(id);
    if (!target || !root.contains(target)) return;
    root.scrollTo({ top: root.scrollTop + target.getBoundingClientRect().top - root.getBoundingClientRect().top - 8,
      behavior: reduced ? "instant" : "smooth" });
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  const list = (close?: () => void) => <nav aria-label={say.label} className="min-w-0 overflow-y-auto p-1">
    <div className="mb-2 flex items-center justify-between gap-2 px-2 text-body font-medium">
      {!close && say.label}
      {adjustable && <div className="w-20"><Select size="sm" aria-label={say.depth} value={String(limit)}
        options={[1, 2, 3].map(n => ({ value: String(n), label: say.level(num(n)) }))}
        onValueChange={v => setLimit(Number(v))} /></div>}
    </div>
    <div onKeyDown={moveFocus}>
      {visible.map(row => {
        const branch = row.level < limit && (rows[rows.indexOf(row) + 1]?.level ?? 0) > row.level;
        const expanded = !closed.includes(row.id);
        return <div key={row.id} className="relative flex items-center" style={{ paddingInlineStart: (row.level - 1) * 12 }}>
          {active === row.id && <motion.span layoutId={base} transition={{ duration: reduced ? 0 : 0.18, ease: EASE_SMOOTH_OUT }}
            className="absolute inset-y-1 start-0 w-0.5 rounded-full bg-brand" />}
          <button type="button" aria-current={active === row.id ? "location" : undefined}
            className="launch-row min-w-0 flex-1 text-left wrap-anywhere" onClick={() => { close?.(); jump(row.id); }}>{row.label}</button>
          {branch && <button type="button" className="launch-row justify-center" aria-expanded={expanded} aria-label={row.label}
            onClick={() => setClosed(expanded ? [...closed, row.id] : closed.filter(id => id !== row.id))}>
            {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          </button>}
        </div>;
      })}
    </div>
  </nav>;
  return <div className="contents-reader">
    {!!rows.length && (narrow ? <LaunchMenu label={say.label} trigger={<><List className="size-4" />{say.label}</>}>{list}</LaunchMenu> : list())}
    <article ref={pane} tabIndex={0} className="min-w-0 flex-1 overflow-y-auto overscroll-contain p-2">{children}</article>
  </div>;
}
