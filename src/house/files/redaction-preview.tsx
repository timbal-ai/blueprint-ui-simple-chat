import { Button } from "@/stacks/ui/button";
import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Copy, EyeOff } from "@/house/icons";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Checkbox } from "@/stacks/ui/checkbox";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { redactedText, toggle, type Redaction } from "./document-model";
import { FileActions, Workspace } from "./workspace";

export type { Redaction } from "./document-model";
export interface RedactionPreviewProps extends FilePiece {
  text: string;
  ranges: readonly Redaction[];
  /** The server must check the revision, authorize the request and erase the actual data. */
  source?: string;
  startClear?: boolean;
  onRemove?: Write<Redaction[]>;
}

export function RedactionPreview({ text, ranges, source, startClear, onRemove, ...props }: RedactionPreviewProps) {
  const { common, redact: say } = words.work.files;
  const [selected, setSelected] = useState(() => (startClear ? [] : ranges.map((_, i) => i)));
  const [sent, setSent] = useState(false);
  const { busy, run, copy } = useFileAction();
  const chosen = ranges.filter((_, i) => selected.includes(i)).sort((a, b) => a.start - b.start);
  const ordered = [...ranges].sort((a, b) => a.start - b.start);
  const preview = redactedText(text, ranges) === null ? null : redactedText(text, chosen);
  const missing = ranges
    .filter((range) => range.required && !chosen.includes(range))
    .map((range) => range.label || range.replacement);
  const disabled = !chosen.length || preview === null || !!missing.length;
  return (
    <Workspace
      {...props}
      attention={!!missing.length}
      icon={<EyeOff />}
      busy={busy}
      meta={`${missing.length ? say.required : say.hidden} · ${num(missing.length || chosen.length)}`}
    >
      <div className="rounded-2xl bg-surface-sunken p-4">
        <div className="rounded-xl bg-card p-5">
          <p className="mb-2 text-xs text-ink-secondary">{source ?? common.preview}</p>
          {preview === null ? (
            <p role="alert" className="text-destructive">
              {say.invalid}
            </p>
          ) : (
            <p aria-live="polite" className="text-sm leading-8 whitespace-pre-wrap">
              {ordered.map((range, i) => (
                <span key={range.start}>
                  {text.slice(ordered[i - 1]?.end ?? 0, range.start)}
                  {chosen.includes(range) ? (
                    <span className="rounded-md bg-ink px-1 py-1 text-card">{range.replacement}</span>
                  ) : (
                    <span className="rounded-md bg-fill px-1 py-1 underline decoration-dashed underline-offset-4">
                      {text.slice(range.start, range.end)}
                    </span>
                  )}
                </span>
              ))}
              {text.slice(ordered.at(-1)?.end ?? 0)}
            </p>
          )}
        </div>
      </div>
      <div>
        <p className="mb-3 flex justify-between text-heading font-medium">
          {say.choose}
          <span className="text-xs text-ink-secondary">
            {num(chosen.length)} / {num(ranges.length)}
          </span>
        </p>
        <div className="grid gap-3 @xl:grid-cols-3">
          {ranges.map(({ start, end, replacement, label, required }, i) => (
            <Checkbox
              key={i}
              className="min-h-11"
              disabled={sent}
              checked={selected.includes(i)}
              onCheckedChange={() => setSelected(toggle(selected, i))}
              label={<span className="text-sm font-medium text-ink">{label || replacement}</span>}
              description={
                selected.includes(i) ? replacement : `${required ? say.required : say.optional} · ${text.slice(start, end)}`
              }
            />
          ))}
        </div>
      </div>
      <FileActions>
        <p role="status" className="mr-auto max-w-lg text-xs text-ink-secondary">
          {missing.length ? `${say.missing}: ${missing.join(", ")}` : say.server}
        </p>
        {onRemove && (
          <ConfirmButton
            variant="outline"
            danger
            act={say.act}
            label={sent ? say.sent : say.act}
            title={say.ask}
            disabled={disabled || sent}
            onConfirm={() =>
              run(async () => {
                await onRemove(chosen);
                setSent(true);
              }, true)
            }
          />
        )}
        <Button leadingIcon={<Copy />} disabled={disabled} onClick={() => preview !== null && void copy(preview)}>
          {say.copy}
        </Button>
      </FileActions>
    </Workspace>
  );
}
