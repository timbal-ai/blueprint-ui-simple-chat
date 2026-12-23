import { useRef, useState, type KeyboardEvent } from "react";
import { save } from "@/house/confirm/save";
import { toast } from "@/house/controls/toast";
import { num, signed } from "@/house/format";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { destination, pasteBlock, quantity, sum, type Grid, type PlanRow } from "./sheet-model";
import "@/styles/sheet-editor.css";

export type { PlanRow } from "./sheet-model";

export interface SheetEditorProps {
  label: string;
  columns: readonly string[];
  /** Saved snapshot. Key the editor by plan revision when switching plans. */
  rows: readonly PlanRow[];
  onSave: (rows: PlanRow[]) => void | Promise<void>;
  className?: string;
}

export function SheetEditor({ label, columns, rows, onSave, className }: SheetEditorProps) {
  const say = words.work.planning.sheet;
  const table = useRef<HTMLTableElement>(null);
  const [draft, setDraft] = useState<Grid | null>(null);
  const [history, setHistory] = useState<Grid[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [fill, setFill] = useState("");
  const [busy, setBusy] = useState(false);
  const editing = useRef<Grid | null>(null);
  const grid = draft ?? rows.map(row => columns.map((_, c) => String(row.values[c] ?? 0)));
  const values = grid.map(row => row.map(quantity));
  const totals = values.map(sum);
  const delta = sum(totals) - sum(rows.map(row => sum(row.values)));
  const changed = values.reduce((n, row, r) => n + row.filter((v,c) => v !== rows[r].values[c]).length, 0);
  const invalid = !Number.isFinite(delta);

  function remember(previous: Grid) {
    setHistory(stack => [...stack.slice(-99), previous]);
    editing.current = null;
  }

  function undo() {
    if (editing.current) {
      setDraft(editing.current);
      editing.current = null;
    } else if (history.length) {
      setDraft(history[history.length - 1]);
      setHistory(history.slice(0, -1));
    }
  }

  function walk(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.nativeEvent.isComposing) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      undo();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      if (editing.current) undo();
      event.currentTarget.select();
      return;
    }
    const next = destination(index, columns.length, rows.length * columns.length, event.key, event.shiftKey);
    if (next === null) return;
    event.preventDefault();
    const field = table.current?.querySelectorAll<HTMLInputElement>("tbody td input")[next];
    if (next === index) field?.blur();
    field?.focus();
    field?.select();
    field?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  async function submit() {
    setBusy(true);
    const saved = await save({
      send: async () => { await onSave(rows.map((row,r) => ({ ...row, values: values[r] }))); return true; },
      undo: async () => onSave([...rows]),
      done: say.saved,
    });
    if (saved) {
      setDraft(null);
      setHistory([]);
      setSelected([]);
    }
    setBusy(false);
  }

  if (!rows.length || !columns.length) return <p className="text-body text-ink-secondary">{say.empty}</p>;
  return (
    <section aria-label={label} className={cn("min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface)", className)}>
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div>
          <p className="text-ink-secondary">{label}</p>
          <p className="text-2xl font-medium tabular-nums">{num(sum(totals), 2)}</p>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" disabled={busy || (!changed && !history.length)} onClick={undo}>{words.confirm.undo}</Button>
          <Button size="sm" loading={busy} disabled={!changed || invalid} onClick={() => void submit()}>{say.save}</Button>
        </div>
      </header>
      {selected.length > 0 && <div className="flex flex-wrap items-center gap-2 border-t border-hairline px-4 py-2">
        <span>{words.table.selected(num(selected.length), selected.length)}</span>
        <Input aria-label={say.value} placeholder={say.value} className="max-w-28" size="sm" inputMode="decimal" value={fill} onValueChange={setFill} />
        <Button size="sm" variant="outline" disabled={busy || !fill.trim() || !Number.isFinite(quantity(fill))} onClick={() => {
          remember(grid);
          setDraft(grid.map((line,r) => selected.includes(rows[r].id) ? line.map(() => String(quantity(fill))) : line));
        }}>{say.fill}</Button>
      </div>}
      <SideScroll y className="plan-sheet max-h-96 border-y border-hairline" role="region" aria-label={label}>
        <table ref={table} className="w-full text-right tabular-nums">
          <thead><tr>
            <th><Checkbox aria-label={words.work.planning.all} checked={selected.length === rows.length} disabled={busy} onCheckedChange={all => setSelected(all ? rows.map(row => row.id) : [])} /></th>
            {columns.map(col => <th key={col}>{col}</th>)}<th>{say.total}</th><th>{say.change}</th>
          </tr></thead>
          <tbody>{rows.map((row,r) => (
            <tr key={row.id} className="border-t border-hairline">
              <th scope="row">
                <Checkbox className="min-h-11 items-center!" label={row.label} checked={selected.includes(row.id)} disabled={busy} onCheckedChange={on => setSelected(on ? [...selected,row.id] : selected.filter(id => id !== row.id))} />
              </th>
              {columns.map((col,c) => (
                <td key={col} data-changed={values[r][c] !== row.values[c] || undefined}>
                  <Input size="sm" inputMode="decimal" autoComplete="off" aria-label={`${row.label}, ${col}`} disabled={busy}
                    aria-invalid={!Number.isFinite(values[r][c])} value={grid[r][c]}
                    onFocus={e => e.currentTarget.select()}
                    onKeyDown={e => walk(e, r * columns.length + c)}
                    onBlur={() => { if (editing.current) remember(editing.current); }}
                    onValueChange={text => {
                      editing.current ??= grid;
                      const next = grid.slice();
                      next[r] = grid[r].slice();
                      next[r][c] = text;
                      setDraft(next);
                    }}
                    onPaste={e => {
                      e.preventDefault();
                      const next = pasteBlock(grid, r, c, e.clipboardData.getData("text/plain"));
                      if (typeof next === "string") { toast.error(say[next]); return; }
                      remember(editing.current ?? grid);
                      setDraft(next);
                    }}
                  />
                </td>
              ))}
              <td>{num(totals[r],2)}</td><td>{signed(totals[r]-sum(row.values),"",2)}</td>
            </tr>
          ))}</tbody>
          <tfoot><tr><th>{say.total}</th>
            {columns.map((col,c) => <td key={col}>{num(sum(values.map(row => row[c])),2)}</td>)}
            <td>{num(sum(totals),2)}</td><td>{signed(delta,"",2)}</td>
          </tr></tfoot>
        </table>
      </SideScroll>
      <p aria-live="polite" className={cn("px-4 py-3 text-xs", invalid ? "text-destructive" : "text-ink-secondary")}>{invalid ? say.invalid : `${say.changed} · ${num(changed)}`}</p>
    </section>
  );
}
