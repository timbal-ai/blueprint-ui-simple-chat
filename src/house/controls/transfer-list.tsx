import { useRef, useState } from "react";
import { num } from "@/house/format";
import { ArrowLeft, ArrowRight, FieldSearch } from "@/house/icons";
import { words } from "@/house/locale";
import { Checkbox } from "@/stacks/ui/checkbox";
import { IconButton } from "@/stacks/ui/icon-button";
import { Input } from "@/stacks/ui/input";
import { checkState, fold, setChecked } from "./choice-model";
import "@/styles/choice.css";

export interface TransferListProps {
  labels: readonly [string, string];
  items: readonly { id: string; label: string; description?: string }[];
  /** IDs on the destination side. */
  value: readonly string[];
  onChange: (ids: string[]) => void;
}

export function TransferList({ labels, items, value, onChange }: TransferListProps) {
  const say = words.parts.choice.transfer;
  const [queries, setQueries] = useState(["", ""]);
  const [picked, setPicked] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const sides = labels.map((label, index) => {
    const rows = items.filter(item => value.includes(item.id) === !!index);
    const visible = rows.filter(item => fold(`${item.label} ${item.description ?? ""}`).includes(fold(queries[index])));
    const ids = visible.map(item => item.id);
    const marked = ids.filter(id => picked.includes(id));
    return { label, rows, visible, ids, marked };
  });
  function search(index: number, query: string) {
    setQueries(current => current.map((q, i) => i === index ? query : q));
  }
  function move(from: number, ids: string[]) {
    if (!ids.length) return;
    onChange(setChecked(value, ids, !from));
    setPicked(setChecked(picked, ids, false));
    search(1 - from, "");
    requestAnimationFrame(() => {
      const list = root.current?.querySelectorAll("section")[1 - from];
      const target = Array.from(list?.querySelectorAll<HTMLElement>("[data-choice]") ?? []).find(el => el.dataset.choice === ids[0]);
      target?.querySelector("input")?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest" });
    });
  }
  function pane(index: number) {
    const { label, rows, visible, ids } = sides[index];
    return (
      <section className="choice-card min-w-0" aria-label={label}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <Checkbox className="items-center! max-sm:min-h-11" label={label} aria-label={`${say.all} · ${label}`}
            checked={checkState(ids, picked).checked} disabled={!ids.length}
            onCheckedChange={on => setPicked(setChecked(picked, ids, on))} />
          <span className="text-xs text-ink-secondary tabular-nums" aria-live="polite">
            {queries[index] && `${num(ids.length)} / `}{num(rows.length)}
          </span>
        </div>
        <Input leadingIcon={<FieldSearch />} aria-label={`${say.search} · ${label}`} placeholder={say.search}
          value={queries[index]} onValueChange={text => search(index, text)}
          onKeyDown={event => {
            if (event.key === "Escape") search(index, "");
            if (event.key === "ArrowDown") event.currentTarget.closest("section")?.querySelector<HTMLInputElement>("[data-choice] input")?.focus();
          }} />
        <ul className="mt-2 max-h-64 overflow-y-auto p-1">
          {!ids.length && <li className="py-4 text-center text-ink-secondary">{say.empty}</li>}
          {visible.map((item, i) => <li key={item.id} className="choice-enter" data-choice={item.id}
            onDoubleClick={() => move(index, [item.id])}>
            <Checkbox label={<span className="wrap-anywhere">{item.label}</span>} description={item.description}
              className="flex! min-h-11 w-full items-center! rounded-lg px-2 py-1.5 hover:bg-fill"
              checked={picked.includes(item.id)} onCheckedChange={on => setPicked(setChecked(picked, [item.id], on))}
              onKeyDown={event => {
                if (event.key === "Enter") move(index, [item.id]);
                else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                  const next = i + (event.key === "ArrowUp" ? -1 : 1);
                  event.currentTarget.closest("ul")?.querySelectorAll<HTMLInputElement>("input")[next]?.focus();
                } else return;
                event.preventDefault();
              }} />
          </li>)}
        </ul>
      </section>
    );
  }
  return (
    <div ref={root} className="@container w-full">
      <div className="flex flex-col gap-3 @2xl:flex-row">
        {pane(0)}
        <div className="flex items-center justify-center gap-2 @2xl:flex-col">
          {sides.map(({ marked }, i) => (
            <IconButton key={i} variant="outline" shape="circle" className="size-11! rotate-90 @2xl:rotate-0"
              aria-label={`${say.move} ${labels[1 - i]}`} disabled={!marked.length} onClick={() => move(i, marked)}>
              {i ? <ArrowLeft /> : <ArrowRight />}
            </IconButton>
          ))}
        </div>
        {pane(1)}
      </div>
    </div>
  );
}
