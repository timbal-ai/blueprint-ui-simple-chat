import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { redactedText, toggle, type Redaction } from "./document-model";
import { FileActions, Workspace } from "./workspace";

export type { Redaction } from "./document-model";
export interface RedactionPreviewProps extends FilePiece {
  text: string;
  ranges: readonly Redaction[];
  /** The server must check the revision, authorize the request and erase the actual data. */
  onRemove: Write<Redaction[]>;
}

export function RedactionPreview({ text, ranges, onRemove, ...props }: RedactionPreviewProps) {
  const { common, redact: say } = words.work.files;
  const [selected, setSelected] = useState(() => ranges.map((_, i) => i));
  const [sent, setSent] = useState(false);
  const { busy, run, copy } = useFileAction();
  const chosen = ranges.filter((_, i) => selected.includes(i)).sort((a,b) => a.start - b.start);
  const preview = redactedText(text, chosen);
  const disabled = !chosen.length || preview === null;
  return (
    <Workspace {...props} busy={busy}>
      <div className="flex flex-col divide-y divide-hairline">
        {ranges.map(({ start, end, replacement }, i) => (
          <Checkbox key={i} className="min-h-11 py-3" disabled={sent} checked={selected.includes(i)} onCheckedChange={() => setSelected(toggle(selected,i))}
            label={<>{text.slice(start,end)} <span className="text-ink-secondary">→ {replacement}</span></>} />
        ))}
      </div>
      <div>
        <p className="mb-2 text-xs text-ink-secondary">{common.preview}</p>
        {preview === null ? <p role="alert" className="text-destructive">{say.invalid}</p> :
          <p aria-live="polite" className="rounded-lg bg-surface-sunken p-3 text-sm whitespace-pre-wrap">{preview}</p>}
      </div>
      <p className="text-body text-ink-secondary">{say.server}</p>
      <FileActions>
        <ConfirmButton variant="outline" danger act={say.act} label={sent ? say.sent : say.act} title={say.ask} disabled={disabled || sent}
          onConfirm={() => run(async () => { await onRemove(chosen); setSent(true); }, true)} />
        <Button disabled={disabled} onClick={() => preview !== null && void copy(preview)}>{say.copy}</Button>
      </FileActions>
    </Workspace>
  );
}
