import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { mergeParagraphs, type ParagraphCopies, type Side } from "./document-model";
import { FileActions, Workspace } from "./workspace";

export type { ParagraphCopies } from "./document-model";
export interface ParagraphMergeProps extends FilePiece {
  paragraphs: readonly ParagraphCopies[];
  onSave: Write<{ id: string; text: string }[]>;
}

export function ParagraphMerge({ paragraphs, onSave, ...props }: ParagraphMergeProps) {
  const { common, merge: say } = words.work.files;
  const [choices, setChoices] = useState(new Map<string, Side>());
  const [done, setDone] = useState(false);
  const { busy, run } = useFileAction();
  const merged = mergeParagraphs(paragraphs, choices);
  const remaining = merged.filter(row => !row.side).length;
  return (
    <Workspace {...props} busy={busy} meta={`${say.remaining} · ${num(remaining)}`}>
      {merged.map(({ id, side, conflict }, index) => conflict && (
        <div key={id} className="grid grid-cols-1 gap-2 @md:grid-cols-2">
          {(["local", "remote"] as const).map(option => (
            <button key={option} type="button" disabled={done} aria-pressed={side === option} onClick={() => setChoices(new Map(choices).set(id,option))}
              className="min-h-11 rounded-xl p-3 text-left inset-ring inset-ring-hairline outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-pressed:inset-ring-brand">
              <span className="mb-2 block text-xs text-ink-secondary">¶ {num(index+1)} · {say[option]}</span>
              {paragraphs[index][option] || common.empty}
            </button>
          ))}
        </div>
      ))}
      <div className="space-y-3 text-sm whitespace-pre-wrap" aria-live="polite">
        <p className="text-xs text-ink-secondary">{say.merged}</p>
        {merged.map(({ id, text, conflict }) => <p key={id} className={conflict ? "border-l-2 border-brand pl-3" : undefined}>{text}</p>)}
        {!merged.length && common.empty}
      </div>
      <FileActions>
        <ConfirmButton title={say.ask} act={common.save} label={done ? common.saved : common.save} disabled={!!remaining || !merged.length || done}
          onConfirm={() => run(async () => { await onSave(merged.map(({id,text}) => ({id,text}))); setDone(true); }, true)} />
      </FileActions>
    </Workspace>
  );
}
