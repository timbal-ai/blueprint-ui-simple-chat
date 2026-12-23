import { GlyphButton } from "@/house/controls/glyph-button";
import { StatusBadge } from "@/house/state/status-badge";
import { FileText, Copy } from "@/house/icons";
import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { num } from "@/house/format";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Frame } from "./frame";
import { markdown, sections, type Entry, type Section } from "./model";

export type { Entry, Section } from "./model";
export interface ChangeDigestProps {
  label: string;
  release?: { context: string; heading: string; file: string };
  entries: readonly Entry[];
  onCopy?: (text: string) => void | Promise<void>;
  className?: string;
}

export function ChangeDigest({ label, release, entries, onCopy, className }: ChangeDigestProps) {
  const say = words.work.delivery.digest;
  const [draft, setDraft] = useState(new Map<string, Section>());
  const [busy, setBusy] = useState(false);
  const options = ([...sections, "omit"] as const).map((value) => ({ value, label: say[value] }));
  const rows = entries.map((row) => ({ ...row, section: draft.get(row.id) ?? row.section }));
  const body = markdown(
    release ? rows.map((row) => ({ ...row, label: row.label.trim() ? `${row.label} (${row.id})` : "" })) : rows,
    say,
  );
  const text = release && body ? `# ${release.heading.trim().replace(/\s+/g, " ")}\n\n${body}` : body;
  const included = rows.filter((row) => row.section !== "omit" && row.label.trim());
  const notes = words.work.delivery.notes;

  async function copy() {
    setBusy(true);
    try {
      if (onCopy) await onCopy(text);
      else await navigator.clipboard.writeText(text);
      toast.success(say.copied);
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Frame
      mark={<FileText />}
      title={label}
      className={className}
      bodyClassName="gap-4"
      line={release?.context}
      state={
        <span role="status">
          <StatusBadge>
            {notes.visible}: {num(included.length)} · {notes.hidden}: {num(rows.length - included.length)}
          </StatusBadge>
        </span>
      }
    >
      {" "}
      <div className="grid gap-4 @2xl:grid-cols-2">
        <section className="min-w-0 rounded-xl bg-surface-sunken p-3">
          <h3 className="mb-3 text-heading font-medium">
            {notes.source} · {num(rows.length)}
          </h3>
          {!rows.length && say.empty}
          <ul className="space-y-2">
            {rows.map((row) => {
              const props = {
                "aria-label": row.label,
                value: row.section,
                options,
                onValueChange: (value: string) => setDraft((current) => new Map(current).set(row.id, value as Section)),
              };
              return (
                <li key={row.id} className="space-y-2 rounded-lg bg-card p-3">
                  <div>
                    <code
                      className={
                        row.section === "omit" ? "text-body text-ink-secondary line-through" : "text-sm font-medium"
                      }
                    >
                      {row.commit ?? row.label}
                    </code>
                    <p className="text-xs text-ink-secondary">
                      {row.id}
                      {row.author && ` · ${row.author}`}
                    </p>
                  </div>
                  <div className="hidden @lg:block">
                    <SegmentedControl
                      size="sm"
                      {...props}
                      options={options.map((option) => ({ ...option, disabled: busy }))}
                    />
                  </div>
                  <div className="@lg:hidden">
                    <Select {...props} disabled={busy} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="min-w-0 rounded-xl bg-surface-sunken p-3">
          <h3 className="mb-3 flex flex-wrap justify-between gap-1 text-heading font-medium">
            {say.preview}
            <span className="text-xs text-ink-secondary">
              {notes.sections}: {num(new Set(included.map((row) => row.section)).size)}
            </span>
          </h3>
          <div className="rounded-lg bg-card p-3">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              {release?.file}
              <GlyphButton className="max-sm:size-11!" label={say.copy} disabled={!text || busy} onClick={() => void copy()}>
                <Copy className="size-4" />
              </GlyphButton>{" "}
            </div>
            <pre className="text-body leading-5 whitespace-pre-wrap wrap-anywhere">{text || say.empty}</pre>
          </div>
        </section>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-xs text-ink-secondary">
        {notes.hint}
        <Button size="sm" variant="outline" disabled={busy || !draft.size} onClick={() => setDraft(new Map())}>
          {notes.reset}
        </Button>
      </footer>
    </Frame>
  );
}
