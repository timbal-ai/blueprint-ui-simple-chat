import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { Check, Cloud } from "@/house/icons";
import { changedPassage, mergeParagraphs, type ParagraphCopies, type Side } from "./document-model";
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
  const remaining = merged.filter((row) => !row.side).length;
  const automatic = merged.filter((row) => !row.conflict).length;
  return (
    <Workspace
      {...props}
      attention={remaining > 0}
      busy={busy}
      icon={<Cloud />}
      meta={remaining ? `${say.remaining} · ${num(remaining)}` : done ? common.saved : say.ready}
    >
      <div className="grid gap-x-4 rounded-2xl bg-surface-sunken p-4 @3xl:grid-cols-9">
        <p className="flex flex-wrap justify-between gap-2 text-heading font-medium @3xl:col-span-5">
          {say.changes}
          <span className="text-xs font-normal text-ink-secondary">
            {say.automatic} · {num(automatic)}
          </span>
        </p>
        <p className="hidden justify-between text-heading font-medium @3xl:col-span-4 @3xl:flex">
          {say.merged}
          <span className="text-xs font-normal text-ink-secondary">{done ? common.saved : say.pending}</span>
        </p>
        {merged.map(({ id, side, conflict, text }, index) => {
          const row = paragraphs[index];
          return (
            <div key={id} className="contents">
              <div className="space-y-3 border-b border-hairline py-5 last-of-type:border-none @3xl:col-span-5">
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-sm font-medium text-ink">¶ {num(index + 1)}</span>
                  {side && <Check className="size-4" />}
                  {conflict ? (side ? say.decided : say.choose) : `${say[side!]} · ${say.automatic}`}
                </p>
                {conflict ? (
                  <div className="grid gap-3 @md:grid-cols-2">
                    {(["remote", "local"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        disabled={done}
                        aria-pressed={side === option}
                        onClick={() => setChoices(new Map(choices).set(id, option))}
                        className="min-h-11 rounded-xl bg-card p-4 text-left inset-ring inset-ring-hairline outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-pressed:inset-ring-brand"
                      >
                        <span className="mb-2 flex items-center gap-2 text-sm font-medium text-ink">
                          {side === option && <Check className="size-4 text-brand" />}
                          {[say[option], row.authors?.[option]].filter(Boolean).join(" · ")}
                        </span>
                        <Diff base={row.base} text={row[option]} />
                      </button>
                    ))}
                  </div>
                ) : (
                  <Diff base={row.base} text={text} />
                )}
              </div>
              <div
                className="my-2 rounded-xl bg-card p-5 @3xl:col-span-4 @3xl:my-0 @3xl:rounded-none @3xl:first-of-type:rounded-t-xl @3xl:last:rounded-b-xl"
                aria-live="polite"
              >
                <p className="mb-2 text-xs text-ink-secondary">
                  <span className="@3xl:hidden">{say.merged} · </span>¶ {num(index + 1)} · {side ? say[side] : say.remaining}
                </p>
                {side ? (
                  <Diff base={row.base} text={text} result />
                ) : (
                  <p>
                    {say.choose}: {row.authors?.remote ?? say.remote} / {row.authors?.local ?? say.local}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        {!merged.length && common.empty}
      </div>
      <FileActions>
        <p className="mr-auto text-xs text-ink-secondary">
          {remaining
            ? `${say.choose} · ${merged
                .filter((row) => !row.side)
                .map((row) => `¶ ${num(merged.indexOf(row) + 1)}`)
                .join(", ")}`
            : merged
                .filter((row) => row.conflict && row.side)
                .map((row) => `¶ ${num(merged.indexOf(row) + 1)} · ${say[row.side!]}`)
                .join(", ")}
        </p>
        <ConfirmButton
          title={say.ask}
          act={say.save}
          label={done ? common.saved : say.save}
          disabled={!!remaining || !merged.length || done}
          onConfirm={() =>
            run(async () => {
              await onSave(merged.map(({ id, text }) => ({ id, text })));
              setDone(true);
            }, true)
          }
        />
      </FileActions>
    </Workspace>
  );
}

function Diff({ base, text, result }: { base: string; text: string; result?: boolean }) {
  const diff = changedPassage(base, text);
  return (
    <span className="text-sm leading-6 whitespace-pre-wrap">
      {diff.before}
      {!result && diff.removed && <del className="mr-1 text-ink-secondary">{diff.removed}</del>}
      <ins className="font-medium decoration-brand underline-offset-4">{diff.added}</ins>
      {diff.after}
    </span>
  );
}
