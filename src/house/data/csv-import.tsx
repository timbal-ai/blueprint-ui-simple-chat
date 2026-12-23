import { GlyphButton } from "@/house/controls/glyph-button";
import { BlockHeader } from "@/house/layout/block-header";
import { useMemo, useRef, useState } from "react";

import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { uploadSize } from "@/house/controls/file-upload-model";
import { assignColumn, reviewImport, type ImportColumn } from "@/house/files/import-model";
import { Avatar } from "@/stacks/ui/avatar";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import "@/styles/file-workspace.css";
import { num, pct } from "@/house/format";
import { ArrowRight, Check, ChevronLeft, ChevronRight, FileText } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";

import { decodeText, matchColumns, parseCsv, type ColumnMap, type Sheet } from "./csv";

export type { ImportColumn as ImportField } from "@/house/files/import-model";

export interface CsvImportProps {
  label: string;
  fields: readonly ImportColumn[];
  initial?: { name: string; source: string };
  exists?: (row: Record<string, string>) => boolean;
  /** One and many, for the button: ["customer", "customers"]. */
  unit: readonly [string, string];
  /** The good rows, by field id. Rejecting keeps the file and its columns for another try. */
  onImport: (rows: Record<string, string>[]) => void | Promise<void>;
  className?: string;
}

const MAX_BYTES = 5_000_000;
const panel = "min-w-0 rounded-(--r-card) bg-card p-5 shadow-(--shadow-surface)";
const shades = ["bg-ink", "bg-ink-secondary", "bg-warning-fill", "bg-fill"];
const text = words.work.files.csv;
type ReviewFilter = "fix" | "existing" | "all";
const NONE = "none";

/**
 * Bring a list from a spreadsheet: choose the file, check which column is
 * which (the ones it recognises are already set) and see what cannot go in,
 * by its line in the file, before anything is written. The good rows go in and
 * the others are named, so one bad email does not stop the rest.
 *
 * The file is read here and never sent: `onImport` gets the rows. The server
 * checks them again.
 */
export function CsvImport({ label, fields, unit, onImport, className, initial, exists }: CsvImportProps) {
  const say = words.blocks.csv;
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; size: number; sheet: Sheet } | undefined>(() => {
    if (!initial) return;
    const sheet = parseCsv(initial.source);
    if (sheet.rows.length) return { name: initial.name, sheet, size: new TextEncoder().encode(initial.source).length };
  });
  const [columns, setColumns] = useState<ColumnMap>(() => matchColumns(fields, file?.sheet.headers ?? []));
  const [remember, setRemember] = useState(true);
  const memory = useRef(new Map<string, ColumnMap>());
  const [limit, setLimit] = useState(60);
  const [review, setReview] = useState(false);
  const [selected, setSelected] = useState(0);
  const [skip, setSkip] = useState(new Set<number>());
  const [update, setUpdate] = useState(true);
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [error, setError] = useState<string>();
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const read = useMemo(
    () => file && reviewImport({ sheet: file.sheet, fields, columns, skipped: skip, needed: say.needed, exists, update }),
    [file, fields, columns, skip, say.needed, exists, update],
  );
  const count = (n: number) => `${num(n)} ${unit[n === 1 ? 0 : 1]}`;
  function saveMapping() {
    if (!file) return;
    const key = JSON.stringify(file.sheet.headers);
    if (remember) memory.current.set(key, columns);
    else memory.current.delete(key);
  }
  async function take(next?: File) {
    if (!next || busy) return;
    setError(undefined);
    if (!/\.(csv|tsv|txt)$/i.test(next.name)) return setError(say.notCsv);
    if (next.size > MAX_BYTES) return setError(say.tooBig);
    setBusy(true);
    try {
      const sheet = parseCsv(decodeText(await next.arrayBuffer()));
      if (!sheet.rows.some((row) => row.some(Boolean))) return setError(say.empty);
      setColumns(memory.current.get(JSON.stringify(sheet.headers)) ?? matchColumns(fields, sheet.headers));
      setFile({ name: next.name, size: next.size, sheet });
      setSelected(0);
      setSkip(new Set());
      setReview(false);
    } catch {
      setError(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  }
  async function send() {
    if (!read?.ready.length || busy) return;
    setBusy(true);
    try {
      await onImport(read.ready);
      saveMapping();
      setFile(undefined);
    } catch (error) {
      toast.error(words.confirm.failed);
      throw error;
    } finally {
      setBusy(false);
    }
  }

  const picker = (
    <input
      ref={input}
      type="file"
      accept=".csv,.tsv,.txt,text/csv"
      className="sr-only"
      tabIndex={-1}
      aria-label={say.choose}
      onChange={(event) => {
        void take(event.target.files?.[0]);
        event.target.value = "";
      }}
    />
  );

  if (!file || !read) {
    return (
      <section
        aria-label={label}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          void take(event.dataTransfer.files[0]);
        }}
        className={cn(
          "flex min-w-0 flex-col items-center gap-3 rounded-(--r-card) border border-dashed px-6 py-10 text-center transition-colors",
          over ? "border-brand bg-brand-tint" : "border-dash bg-card",
          className,
        )}
      >
        {picker}
        <BlockHeader title={label} mark={<FileText />} />
        <p className="text-body text-ink">{say.drop}</p>
        <p className="text-xs text-ink-secondary">{say.columns(fields.map((field) => field.label).join(", "))}</p>
        <Button size="sm" variant="secondary" onClick={() => input.current?.click()}>
          {say.choose}
        </Button>
        {error ? (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </section>
    );
  }

  const { headers, rows: cells } = file.sheet;
  const automatic = matchColumns(fields, headers);
  const taken = Object.values(columns).filter((col) => col !== null);
  const required = fields.filter((field) => field.required);
  const missing = required.filter((field) => columns[field.id] == null);
  const rows = read.rows;
  const visible = rows.filter((row) => filter === "all" || (filter === "existing" ? row.existing : row.status === "fix"));
  const index = Math.min(selected, Math.max(0, rows.length - 1));
  const active = rows[index];
  const [first, ...rest] = fields;
  const matches = rows.filter((row) => row.existing).length;
  const fixes = rows.filter((row) => row.status === "fix");
  function repair(row: number, col: number, value: string) {
    if (!file) return;
    const next = cells.slice();
    next[row] = [...next[row]];
    next[row][col] = value.trim();
    setFile({ ...file, sheet: { headers, rows: next } });
  }
  function choose(next: ReviewFilter) {
    setLimit(60);
    setFilter(next);
    setSelected(
      Math.max(
        0,
        rows.findIndex((row) => next === "all" || (next === "existing" ? row.existing : row.status === "fix")),
      ),
    );
  }
  const facts = rest.filter((field) => columns[field.id] != null).slice(1, 5);
  const stages = [text.file, text.map, text.review];
  const step = review ? 2 : 1;
  return (
    <section
      aria-label={label}
      className={cn("@container file-workspace w-full min-w-0 text-body text-ink wrap-anywhere", className)}
    >
      <div className="grid gap-4 @4xl:grid-cols-10">
        <div className={cn(panel, "flex flex-col gap-5 @4xl:col-span-7")}>
          <BlockHeader
            title={file.name}
            line={label}
            mark={<FileText />}
            className="border-b border-hairline pb-4"
            aside={
              <div className="max-w-60 @2xl:max-w-none">
                <ol className="flex flex-wrap gap-3 text-xs text-ink-secondary">
                  {stages.map((stage, i) => (
                    <li
                      key={stage}
                      aria-current={step === i ? "step" : undefined}
                      className="flex items-center gap-1 aria-current:text-ink"
                    >
                      <span
                        className={cn(
                          "grid size-6 place-items-center rounded-full border border-hairline",
                          step === i && "bg-ink text-card",
                        )}
                      >
                        {i < step ? <Check className="size-3" /> : num(i + 1)}
                      </span>
                      {stage}
                    </li>
                  ))}
                </ol>
              </div>
            }
          />
          {!review ? (
            <>
              <p className="flex flex-wrap justify-between gap-2 text-heading font-medium">
                {text.map}
                <span className="text-xs font-normal text-ink-secondary">
                  {text.required}: {required.map((field) => field.label).join(", ")}
                </span>
              </p>
              <div className="divide-y divide-hairline">
                <div className="hidden gap-4 pb-2 text-xs text-ink-secondary @2xl:flex">
                  <span className="flex-1">{text.source}</span>
                  <span className="w-2/5">{text.field}</span>
                  <span className="w-28">{words.work.files.links.status}</span>
                </div>
                {headers.map((header, i) => {
                  const field = fields.find((item) => columns[item.id] === i);
                  return (
                    <div key={i} className="flex flex-col gap-2 py-2.5 @2xl:flex-row @2xl:items-center @2xl:gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">{header || say.unnamed(num(i + 1))}</p>
                        <p className="line-clamp-1 font-mono text-xs text-ink-secondary">
                          {cells
                            .slice(0, 3)
                            .map((row) => row[i])
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      </div>
                      <ArrowRight className="hidden size-4 text-ink-tertiary @2xl:block" />
                      <div className="min-w-0 @2xl:w-2/5">
                        <Select
                          size="sm"
                          aria-label={say.columnFor(header)}
                          value={field ? `f:${field.id}` : NONE}
                          disabled={busy}
                          options={[
                            { value: NONE, label: say.leaveOut },
                            ...fields.map((item) => ({
                              value: `f:${item.id}`,
                              label: `${item.label}${item.required ? " *" : ""}`,
                              disabled: columns[item.id] != null && columns[item.id] !== i,
                            })),
                          ]}
                          onValueChange={(value) =>
                            setColumns(assignColumn(columns, i, value === NONE ? undefined : value.slice(2)))
                          }
                        />
                      </div>
                      <span className="flex w-28 items-center gap-1 text-xs text-ink-secondary">
                        {field && <Check className="size-3" />}
                        {field ? (automatic[field.id] === i ? text.auto : text.manual) : say.leaveOut}
                      </span>
                    </div>
                  );
                })}
              </div>
              {!!missing.length && (
                <p className="text-destructive">
                  {say.needsColumn}: {missing.map((item) => item.label).join(", ")}
                </p>
              )}
              <Checkbox
                className="rounded-xl bg-surface-sunken p-3"
                label={text.remember}
                description={text.same}
                checked={remember}
                onCheckedChange={setRemember}
              />
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-heading font-medium">{text.review}</h4>
                <SegmentedControl
                  aria-label={text.review}
                  value={filter}
                  size="sm"
                  onValueChange={(value) => choose(value as ReviewFilter)}
                  options={[
                    { value: "fix", label: `${text.fix} ${num(fixes.length)}` },
                    ...(exists ? [{ value: "existing", label: `${text.existing} ${num(matches)}` }] : []),
                    { value: "all", label: `${text.all} ${num(rows.length)}` },
                  ]}
                />
              </div>
              <div className="max-h-144 divide-y divide-hairline overflow-y-auto">
                <div className="hidden items-center gap-3 px-3 pb-2 text-xs text-ink-secondary @2xl:flex">
                  <span className="w-5">#</span>
                  <span className="min-w-28 flex-1">{first?.label}</span>
                  {facts.map((field) => (
                    <span key={field.id} className="flex-1">
                      {field.label}
                    </span>
                  ))}
                  <span className="w-20">{words.work.files.links.status}</span>
                </div>
                {visible.slice(0, limit).map((row) => {
                  const ordinal = rows.indexOf(row);
                  const omitted = skip.has(row.index);
                  return (
                    <div
                      key={row.index}
                      className={cn(
                        "space-y-1 rounded-xl px-3 py-2 hover:bg-fill-hover",
                        active === row && "bg-surface-sunken inset-ring inset-ring-brand",
                      )}
                    >
                      <button
                        type="button"
                        className="flex min-h-11 w-full flex-wrap items-center gap-3 text-left text-xs"
                        onClick={() => setSelected(ordinal)}
                      >
                        <span className="w-5">{num(row.index + 1)}</span>
                        <span className="min-w-28 flex-1">
                          <span className="text-sm font-medium text-ink">{(first && row.values[first.id]) || say.needed}</span>
                          <span className="block text-ink-secondary">{rest[0] && row.values[rest[0].id]}</span>
                        </span>
                        {facts.map((field) => (
                          <span key={field.id} className="hidden flex-1 text-body text-ink-secondary @2xl:block">
                            {row.values[field.id]}
                          </span>
                        ))}
                        <span
                          className={cn(
                            "w-20 rounded-md px-2 py-1",
                            row.status === "fix" && "bg-warning-chip text-warning-chip-on",
                          )}
                        >
                          {text[row.status]}
                        </span>
                      </button>
                      <div className="flex flex-wrap items-center gap-2">
                        {!omitted &&
                          row.issues.map(({ field, message, suggestion }) => (
                            <RepairField
                              key={field.id}
                              label={`${field.label}: ${message}`}
                              value={row.values[field.id]}
                              suggestion={suggestion}
                              onSave={(value) => repair(row.index, columns[field.id]!, value)}
                            />
                          ))}
                        {(row.issues.length > 0 || omitted || active === row) && (
                          <div className="ml-auto flex justify-end">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={row.existing && !update}
                              onClick={() => {
                                const next = new Set(skip);
                                if (omitted) next.delete(row.index);
                                else next.add(row.index);
                                setSkip(next);
                              }}
                            >
                              {omitted ? text.restore : text.skip}
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {visible.length > limit && (
                  <Button variant="outline" onClick={() => setLimit(limit + 60)}>
                    {say.more(num(visible.length - limit))}
                  </Button>
                )}
                {!visible.length && <p className="py-6 text-center text-ink-secondary">{words.work.files.common.empty}</p>}
              </div>
            </>
          )}
          <footer className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-4">
            <span className="mr-auto text-xs text-ink-secondary">
              {review
                ? say.leftOut(count(rows.length - read.ready.length))
                : `${text.map} · ${num(taken.length)} / ${num(headers.length)}`}
            </span>
            <GlyphButton
              label={text.back}
              variant="outline"
              onClick={() => {
                if (review) setReview(false);
                else {
                  saveMapping();
                  setFile(undefined);
                }
              }}
            >
              <ChevronLeft />
            </GlyphButton>
            {review ? (
              <ConfirmButton
                act={say.act(count(read.ready.length))}
                title={text.ask}
                description={say.leftOut(count(rows.length - read.ready.length))}
                onConfirm={send}
                disabled={!read.ready.length || busy}
              />
            ) : (
              <Button
                disabled={!taken.length || !!missing.length}
                onClick={() => {
                  choose(fixes.length ? "fix" : "all");
                  setReview(true);
                }}
              >
                {text.next}
              </Button>
            )}
          </footer>
        </div>
        <aside className="flex min-w-0 flex-col gap-4 @4xl:col-span-3">
          {active && first && (
            <div className={panel}>
              <div className="mb-4 flex items-center gap-1">
                <div className="mr-auto">
                  <h4 className="text-heading font-medium">{text.preview}</h4>
                  <span className="text-xs text-ink-secondary">
                    {text.row} {num(index + 1)} / {num(rows.length)}
                  </span>
                </div>
                <GlyphButton
                  variant="ghost"
                  label={text.previous}
                  size="sm"
                  disabled={!index}
                  onClick={() => setSelected(index - 1)}
                >
                  <ChevronLeft />
                </GlyphButton>
                <GlyphButton
                  variant="outline"
                  label={text.following}
                  size="sm"
                  disabled={index >= rows.length - 1}
                  onClick={() => setSelected(index + 1)}
                >
                  <ChevronRight />
                </GlyphButton>
              </div>
              <div className="space-y-2 rounded-xl bg-surface-sunken p-4 text-xs">
                <p className="mb-3 flex items-center gap-2 text-sm font-medium text-ink">
                  <Avatar name={active.values[first.id] || "?"} />
                  {active.values[first.id] || say.needed}
                </p>
                {rest.map((field) => (
                  <p key={field.id} className="flex justify-between gap-2">
                    <span className="text-ink-secondary">{field.label}</span>
                    {columns[field.id] == null ? text.unmatched : active.values[field.id] || "—"}
                  </p>
                ))}
                <p className="border-t border-hairline pt-3">
                  {text[active.status]} · {active.issues[0]?.message || (active.ready ? text.ready : text.skip)}
                </p>
              </div>
            </div>
          )}
          <div className={cn(panel, "flex-1 space-y-3 text-xs")}>
            <p className="flex justify-between gap-2 text-heading font-medium">
              {text.summary}
              <span className="text-xs text-ink-secondary">{uploadSize(file.size)}</span>
            </p>
            <div className="flex h-2 overflow-hidden rounded-full">
              {read.summary.map(({ key, count }, i) => (
                <span key={key} className={shades[i]} style={{ width: `${(100 * count) / (rows.length || 1)}%` }} />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {read.summary.map(({ key, count }, i) => (
                <div key={key} className="flex items-center gap-1">
                  <span className={cn("size-2 rounded-full", shades[i])} />
                  {text[key]}
                  <span className="ml-auto">{num(count)}</span>
                </div>
              ))}
            </div>
            <p className="border-t border-hairline pt-3 text-heading font-medium">{text.fill}</p>
            <div className="space-y-1.5">
              {read.coverage.map(({ field, share }) => (
                <div key={field.id} className="flex items-center gap-2">
                  <span className="w-20">{field.label}</span>
                  <span className="h-1 flex-1 overflow-hidden rounded-full bg-fill">
                    <span
                      className={cn("block h-full", field.required && share < 1 ? "bg-warning-fill" : "bg-ink-secondary")}
                      style={{ width: `${share * 100}%` }}
                    />
                  </span>
                  <span className="min-w-10 text-right tabular-nums">
                    {columns[field.id] == null ? text.unmatched : pct(share)}
                  </span>
                </div>
              ))}
            </div>
            {exists && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
                {text.existing}
                <SegmentedControl
                  aria-label={text.existing}
                  size="sm"
                  value={update ? "update" : "skip"}
                  options={[
                    { value: "update", label: text.update },
                    { value: "skip", label: text.skip },
                  ]}
                  onValueChange={(value) => setUpdate(value === "update")}
                />
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

function RepairField({
  label,
  value,
  suggestion,
  onSave,
}: {
  label: string;
  value: string;
  suggestion?: string;
  onSave: (next: string) => void;
}) {
  const [draft, setDraft] = useState(suggestion ?? value);
  return (
    <div className="flex min-w-44 flex-1 flex-wrap items-center gap-2 text-xs">
      <span>{label}</span>
      <div className="min-w-28 flex-1">
        <Input
          aria-label={label}
          value={draft}
          onValueChange={setDraft}
          onKeyDown={(event) => {
            if (event.key === "Enter" && draft.trim()) onSave(draft);
          }}
        />
      </div>
      <Button size="sm" variant="outline" disabled={!draft.trim() || draft === value} onClick={() => onSave(draft)}>
        {suggestion === draft ? text.apply : words.work.files.common.save}
      </Button>
    </div>
  );
}
