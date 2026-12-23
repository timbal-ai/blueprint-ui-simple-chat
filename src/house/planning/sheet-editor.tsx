import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { SelectionBar } from "@/house/menu/selection-bar";
import { UndoArrow, ArrowUp, ArrowDown, CopySheets, Columns } from "@/house/icons";
import { useRef, useState, type KeyboardEvent } from "react";
import { save } from "@/house/confirm/save";
import { toast } from "@/house/controls/toast";
import { num, signed, pctMoved, pct } from "@/house/format";
import { Meter } from "@/house/figures/marks";
import { adjustPeriods } from "./sheet-model";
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
  plan?: { cap: number; version: number; description: string; savedBy: string; initial?: Grid; selected?: string[] };
}

export function SheetEditor({ label, columns, rows, onSave, className, plan }: SheetEditorProps) {
  const say = words.work.planning.sheet;
  const table = useRef<HTMLTableElement>(null);
  const [draft, setDraft] = useState<Grid | null>(plan?.initial ?? null);
  const [history, setHistory] = useState<Grid[]>([]);
  const [selected, setSelected] = useState<string[]>(plan?.selected ?? []);

  const [busy, setBusy] = useState(false);
  const editing = useRef<Grid | null>(null);
  const grid = draft ?? rows.map((row) => columns.map((_, c) => String(row.values[c] ?? 0)));
  const values = grid.map((row) => row.map(quantity));
  const totals = values.map(sum);
  const delta = sum(totals) - sum(rows.map((row) => sum(row.values)));
  const changed = values.reduce((n, row, r) => n + row.filter((v, c) => v !== rows[r].values[c]).length, 0);
  const invalid = !Number.isFinite(delta);
  const t = words.work.planning.portfolio;
  const periods = columns.map((_, i) => sum(values.map((v) => v[i])));
  const pace = (plan?.cap ?? 0) / Math.max(1, columns.length);
  const scale = Math.max(1, pace, ...periods) * 1.1;
  const prior = sum(rows.map((r) => r.prior ?? sum(r.values)));
  const budget = sum(totals);
  const changes = rows
    .map((row, i) => ({ row, i, cells: columns.map((col, c) => ({ col, c })).filter(({ c }) => values[i][c] !== row.values[c]) }))
    .filter((x) => x.cells.length);
  function replace(next: Grid) {
    remember(grid);
    setDraft(next);
  }

  function remember(previous: Grid) {
    setHistory((stack) => [...stack.slice(-99), previous]);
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
      send: async () => {
        await onSave(rows.map((row, r) => ({ ...row, values: values[r] })));
        return true;
      },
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
    <section
      aria-label={label}
      className={cn("min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface)", className)}
    >
      <BlockHeader
        className="items-center px-4 py-5"
        title={label}
        line={
          plan ? (
            `${plan.description} · ${t.revision} ${num(plan.version)} · ${plan.savedBy}`
          ) : (
            <span className="text-2xl font-medium tabular-nums text-ink">{num(budget, 2)}</span>
          )
        }
        aside={
          <div className="flex gap-1">
            <GlyphButton label={words.confirm.undo} disabled={busy || (!editing.current && !history.length)} onClick={undo}>
              <UndoArrow />
            </GlyphButton>
            {!plan && (
              <Button size="sm" loading={busy} disabled={!changed || invalid} onClick={() => void submit()}>
                {say.save}
              </Button>
            )}
          </div>
        }
      />
      {plan && (
        <div className="mx-4 mb-4 grid grid-cols-2 gap-3 rounded-xl bg-surface-sunken p-4 sm:grid-cols-4">
          {[
            [say.total, num(budget, 2), prior ? `${pctMoved(budget / prior - 1)} · ${t.past}` : "—"],
            [t.cap, num(plan.cap - budget, 2), plan.cap ? pct(budget / plan.cap) : "—"],
            [t.run, num(periods[periods.length - 1] * columns.length, 2), columns.at(-1)],
            [t.changes, signed(delta, "", 2), `${num(changed)} · ${say.changed}`],
          ].map(([title, value, detail]) => (
            <div key={title} className="text-xs text-ink-secondary">
              {title}
              <p className="my-1 text-figure font-medium tabular-nums text-ink">{value}</p>
              {detail}
            </div>
          ))}
        </div>
      )}
      <div className="flex min-w-0 flex-col lg:flex-row">
        <div className="min-w-0 flex-1">
          <SideScroll y className="plan-sheet max-h-160 border-y border-hairline" role="region" aria-label={label}>
            <table ref={table} className="w-full text-right tabular-nums">
              <thead>
                <tr>
                  <th>
                    <Checkbox
                      aria-label={words.work.planning.all}
                      checked={selected.length === rows.length ? true : selected.length ? "mixed" : false}
                      disabled={busy}
                      onCheckedChange={(all) => setSelected(all ? rows.map((row) => row.id) : [])}
                    />
                  </th>
                  {columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                  <th>{say.total}</th>
                  <th>{plan ? t.past : say.change}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, r) => (
                  <tr key={row.id} aria-selected={selected.includes(row.id)} className="border-t border-hairline">
                    <th scope="row">
                      <Checkbox
                        className="min-h-11 items-center!"
                        label={<span className="text-sm font-medium text-ink">{row.label}</span>}
                        description={row.detail}
                        checked={selected.includes(row.id)}
                        disabled={busy}
                        onCheckedChange={(on) => setSelected(on ? [...selected, row.id] : selected.filter((id) => id !== row.id))}
                      />
                    </th>
                    {columns.map((col, c) => (
                      <td key={col} data-changed={values[r][c] !== row.values[c] || undefined}>
                        <Input
                          size="sm"
                          inputMode="decimal"
                          autoComplete="off"
                          aria-label={`${row.label}, ${col}`}
                          disabled={busy}
                          aria-invalid={!Number.isFinite(values[r][c])}
                          value={grid[r][c]}
                          onFocus={(e) => e.currentTarget.select()}
                          onKeyDown={(e) => walk(e, r * columns.length + c)}
                          onBlur={() => {
                            if (editing.current) remember(editing.current);
                          }}
                          onValueChange={(text) => {
                            editing.current ??= grid;
                            const next = grid.slice();
                            next[r] = grid[r].slice();
                            next[r][c] = text;
                            setDraft(next);
                          }}
                          onPaste={(e) => {
                            e.preventDefault();
                            const next = pasteBlock(grid, r, c, e.clipboardData.getData("text/plain"));
                            if (typeof next === "string") {
                              toast.error(say[next]);
                              return;
                            }
                            remember(editing.current ?? grid);
                            setDraft(next);
                          }}
                        />
                      </td>
                    ))}
                    <td>{num(totals[r], 2)}</td>
                    <td>
                      {plan ? (row.prior ? pctMoved(totals[r] / row.prior - 1) : "—") : signed(totals[r] - sum(row.values), "", 2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th>{say.total}</th>
                  {columns.map((col, c) => (
                    <td key={col}>{num(sum(values.map((row) => row[c])), 2)}</td>
                  ))}
                  <td>{num(budget, 2)}</td>
                  <td>{plan ? (prior ? pctMoved(budget / prior - 1) : "—") : signed(delta, "", 2)}</td>
                </tr>
              </tfoot>
            </table>
          </SideScroll>
          {selected.length > 0 && (
            <div className="sheet-actions sticky bottom-2 z-10 mx-auto my-2 w-full max-w-md px-2">
              <SelectionBar
                glyphs
                count={selected.length}
                total={rows.length}
                onClear={() => setSelected([])}
                onSelectAll={() => setSelected(rows.map((r) => r.id))}
                actions={
                  invalid || busy
                    ? []
                    : (["up", "down", "copy", "spread"] as const).map((op, i) => ({
                        id: op,
                        label: [say.raise, say.lower, t.copy, t.spread][i],
                        icon: [<ArrowUp key="up" />, <ArrowDown key="down" />, <CopySheets key="copy" />, <Columns key="split" />][i],
                        onSelect: () =>
                          replace(
                            grid.map((line, r) => (selected.includes(rows[r].id) ? adjustPeriods(values[r], op).map(String) : line)),
                          ),
                      }))
                }
              />
            </div>
          )}
          <p
            aria-live="polite"
            className={cn(
              selected.length && !invalid && "sr-only",
              "px-4 py-3 text-xs",
              invalid ? "text-destructive" : "text-ink-secondary",
            )}
          >
            {invalid ? say.invalid : `${say.changed} · ${num(changed)}`}
          </p>
        </div>
        {plan && (
          <aside className="flex flex-col gap-3 border-hairline p-4 lg:w-64 lg:border-l">
            <p className="text-heading font-medium">
              {t.changes} · {num(changed)}
            </p>
            {changes.map(({ row, i, cells }) => (
              <div key={row.id} className="rounded-xl bg-surface-sunken p-3 text-xs">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-medium text-ink">{row.label}</span> · {signed(totals[i] - sum(row.values), "", 2)}
                  <GlyphButton
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    label={`${t.revert} ${row.label}`}
                    onClick={() => replace(grid.map((line, r) => (r === i ? row.values.map(String) : line)))}
                  >
                    <UndoArrow />
                  </GlyphButton>
                </div>
                {cells.map(({ col, c }) => (
                  <p key={col}>
                    {col} <s>{num(row.values[c], 2)}</s> → {num(values[i][c], 2)}
                  </p>
                ))}
              </div>
            ))}
            <p className="mt-auto border-t border-hairline pt-4 text-heading font-medium">
              {t.pace} · {num(pace, 2)}
            </p>
            {columns.map((col, c) => (
              <div className="flex items-center gap-2 text-xs" key={col}>
                {col}
                <span className="relative min-w-0 flex-1">
                  <Meter
                    tone={periods[c] > pace ? "warning" : undefined}
                    className="w-full"
                    value={invalid ? 0 : periods[c] / scale}
                  />
                  {!invalid && pace > 0 && (
                    <span aria-hidden className="absolute -inset-y-1 w-px bg-ink" style={{ left: `${(100 * pace) / scale}%` }} />
                  )}
                </span>
                {num(periods[c], 2)}
              </div>
            ))}
            {!invalid && <p className="text-xs text-ink-secondary">{say.saving(num(budget, 2))}</p>}
            <div className="flex flex-wrap gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={busy || !changed}
                onClick={() => replace(rows.map((row) => row.values.map(String)))}
              >
                {t.revert}
              </Button>
              <Button size="sm" disabled={!changed || invalid} loading={busy} onClick={() => void submit()}>
                {say.save} · {num(plan.version + 1)}
              </Button>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
