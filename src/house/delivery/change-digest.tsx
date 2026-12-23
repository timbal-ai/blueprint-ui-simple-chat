import { useState } from "react";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Frame } from "./frame";
import { markdown, sections, type Entry, type Section } from "./model";

export type { Entry, Section } from "./model";
export interface ChangeDigestProps {
  label: string;
  entries: readonly Entry[];
  onCopy?: (text: string) => void | Promise<void>;
  className?: string;
}

export function ChangeDigest({ label, entries, onCopy, className }: ChangeDigestProps) {
  const say = words.work.delivery.digest;
  const [draft, setDraft] = useState(new Map<string, Section>());
  const [busy, setBusy] = useState(false);
  const options = ([...sections, "omit"] as const).map(value => ({ value, label: say[value] }));
  const rows = entries.map(row => ({ ...row, section: draft.get(row.id) ?? row.section }));
  const text = markdown(rows, say);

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
    <Frame title={label} className={className}>
      <ul className="divide-y divide-hairline px-4">
        {rows.map(row => (
          <li key={row.id} className="flex flex-col gap-x-4 gap-y-2 py-2.5 @md:flex-row @md:items-center">
            <span className="min-w-0 flex-1"><span className="mr-2 text-xs text-ink-secondary">{row.id}</span>{row.label}</span>
            <div className="@md:w-40">
              <Select aria-label={row.label} options={options} value={row.section} disabled={busy}
                onValueChange={value => setDraft(current => new Map(current).set(row.id, value as Section))} />
            </div>
          </li>
        ))}
      </ul>
      <footer className="border-t border-hairline p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-ink-secondary">{say.preview}</span>
          <Button variant="primary" size="sm" disabled={!text} loading={busy} onClick={() => void copy()}>{say.copy}</Button>
        </div>
        <pre className="mt-2 text-xs whitespace-pre-wrap wrap-anywhere">{text || say.empty}</pre>
      </footer>
    </Frame>
  );
}
