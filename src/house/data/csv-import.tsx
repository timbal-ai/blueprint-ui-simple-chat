import { useMemo, useRef, useState } from "react";

import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { FileText } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";

import { decodeText, matchColumns, parseCsv, readRows, type ColumnMap, type ImportField, type Sheet } from "./csv";

export type { ImportField } from "./csv";

export interface CsvImportProps {
  label: string;
  fields: readonly ImportField[];
  /** One and many, for the button: ["customer", "customers"]. */
  unit: readonly [string, string];
  /** The good rows, by field id. Rejecting keeps the file and its columns for another try. */
  onImport: (rows: Record<string, string>[]) => void | Promise<void>;
  className?: string;
}

const MAX_BYTES = 5_000_000;
const SHOWN = 5;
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
export function CsvImport({ label, fields, unit, onImport, className }: CsvImportProps) {
  const say = words.blocks.csv;
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; sheet: Sheet }>();
  const [columns, setColumns] = useState<ColumnMap>({});
  const [error, setError] = useState<string>();
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const read = useMemo(() => file && readRows(file.sheet, fields, columns, say.needed), [file, fields, columns, say.needed]);
  const count = (n: number) => `${num(n)} ${unit[n === 1 ? 0 : 1]}`;

  async function take(next?: File) {
    if (!next) return;
    setError(undefined);
    if (!/\.(csv|tsv|txt)$/i.test(next.name)) return setError(say.notCsv);
    if (next.size > MAX_BYTES) return setError(say.tooBig);
    const sheet = parseCsv(decodeText(await next.arrayBuffer()));
    if (!sheet.rows.length) return setError(say.empty);
    setColumns(matchColumns(fields, sheet.headers));
    setFile({ name: next.name, sheet });
  }

  async function send() {
    if (!read?.ready.length || busy) return;
    setBusy(true);
    try {
      await onImport(read.ready);
      setFile(undefined);
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  }

  const picker = (
    <input ref={input} type="file" accept=".csv,.tsv,.txt,text/csv" className="sr-only" tabIndex={-1} aria-label={say.choose}
      onChange={(event) => { void take(event.target.files?.[0]); event.target.value = ""; }} />
  );

  if (!file || !read) {
    return (
      <section
        aria-label={label}
        onDragOver={(event) => { event.preventDefault(); setOver(true); }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false); }}
        onDrop={(event) => { event.preventDefault(); setOver(false); void take(event.dataTransfer.files[0]); }}
        className={cn("flex min-w-0 flex-col items-center gap-3 rounded-(--r-card) border border-dashed px-6 py-10 text-center transition-colors", over ? "border-brand bg-brand-tint" : "border-dash bg-card", className)}
      >
        {picker}
        <FileText aria-hidden className="size-6 text-icon-muted" />
        <p className="text-body text-ink">{say.drop}</p>
        <p className="text-xs text-ink-secondary">{say.columns(fields.map((field) => field.label).join(", "))}</p>
        <Button size="sm" variant="secondary" onClick={() => input.current?.click()}>{say.choose}</Button>
        {error ? <p role="alert" className="text-xs text-destructive">{error}</p> : null}
      </section>
    );
  }

  const taken = Object.values(columns);
  const first = file.sheet.rows[0];
  const unseen = read.problems.length - SHOWN;
  return (
    <section aria-label={label} className={cn("@container min-w-0 rounded-(--r-card) bg-card shadow-(--shadow-surface)", className)}>
      {picker}
      <header className="flex min-w-0 items-center gap-3 border-b border-hairline px-4 py-3">
        <FileText aria-hidden className="size-4 shrink-0 text-icon-muted" />
        <span className="min-w-0 flex-1 truncate text-body font-medium text-ink">{file.name}</span>
        <Button size="xs" variant="secondary" disabled={busy} onClick={() => input.current?.click()}>{say.change}</Button>
      </header>
      {error ? <p role="alert" className="px-4 pt-3 text-xs text-destructive">{error}</p> : null}
      <ul className="divide-y divide-hairline px-4">
        {fields.map((field) => {
          const at = columns[field.id] ?? null;
          const missing = field.required && at === null;
          return (
            <li key={field.id} className="grid grid-cols-1 items-center gap-x-4 gap-y-1.5 py-2.5 @md:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)]">
              <span className="text-body text-ink">{field.label}</span>
              <Select
                size="sm"
                aria-label={say.columnFor(field.label)}
                disabled={busy}
                value={at === null ? NONE : String(at)}
                options={[
                  { value: NONE, label: say.leaveOut },
                  ...file.sheet.headers.map((header, index) => ({ value: String(index), label: header || say.unnamed(num(index + 1)), disabled: index !== at && taken.includes(index) })),
                ]}
                onValueChange={(value) => setColumns({ ...columns, [field.id]: value === NONE ? null : Number(value) })}
              />
              <span className={cn("min-w-0 truncate text-xs", missing ? "text-destructive" : "text-ink-secondary")}>{missing ? say.needsColumn : at === null ? null : first[at]}</span>
            </li>
          );
        })}
      </ul>
      {read.problems.length ? (
        <div className="border-t border-hairline px-4 py-3">
          <h3 className="text-xs font-medium text-ink-secondary">{say.leftOut(count(read.refused))}</h3>
          <ul className="mt-1.5 flex flex-col gap-1 text-body">
            {read.problems.slice(0, SHOWN).map((problem) => (
              <li key={`${problem.line}-${problem.field}`} className="flex min-w-0 gap-3">
                <span className="w-16 shrink-0 text-ink-secondary tabular-nums">{say.line(num(problem.line))}</span>
                <span className="min-w-0 wrap-anywhere text-ink">{problem.field}: {problem.message}</span>
              </li>
            ))}
          </ul>
          {unseen > 0 ? <p className="mt-1.5 text-xs text-ink-secondary">{say.more(num(unseen))}</p> : null}
        </div>
      ) : null}
      <footer className="flex justify-end gap-2 border-t border-hairline px-4 py-3">
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => setFile(undefined)}>{words.controls.cancel}</Button>
        <Button size="sm" variant="primary" disabled={!read.ready.length} loading={busy} onClick={() => void send()}>{say.act(count(read.ready.length))}</Button>
      </footer>
    </section>
  );
}
