import { useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { ArrowDown, ArrowUp, FileText } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { insert, move } from "./sequence";
import { FileActions, Workspace } from "./workspace";

export interface ProofItem { id: string; label: string; thumbnail?: ReactNode }
export type OrderedProofProps = FilePiece & {
  items: readonly ProofItem[];
  /** Supply a positive count for a contact sheet. Omit it to start with all pages included. */
  pick?: number;
  onSubmit: Write<string[]>;
};

export function OrderedProof({ items, pick, onSubmit, ...props }: OrderedProofProps) {
  const { common, proof: say } = words.work.files;
  const [history, setHistory] = useState<string[][]>(() => [pick === undefined ? items.map(item => item.id) : []]);
  const [candidate, setCandidate] = useState<string>();
  const [done, setDone] = useState(false);
  const { run, busy } = useFileAction();
  const byId = new Map(items.map(item => [item.id, item]));
  const ids = history[history.length - 1].filter(id => byId.has(id));
  const left = items.filter(item => !ids.includes(item.id));
  const limit = pick ?? items.length;
  const full = ids.length === limit;
  function change(next: string[]) {
    setHistory([...history, next]);
    setCandidate(undefined);
    setDone(false);
  }
  function thumb(item: ProofItem) {
    return <span className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-surface-sunken text-ink-secondary">
      {item.thumbnail ?? <FileText aria-hidden className="size-6" />}
    </span>;
  }
  return (
    <Workspace {...props} busy={busy} meta={`${num(ids.length)} / ${num(limit)}`}>
      {!items.length && common.empty}
      {pick !== undefined && <div className="grid grid-cols-2 gap-3 @md:grid-cols-3">
        {items.map(item => {
          const index = ids.indexOf(item.id);
          return (
            <button type="button" key={item.id} aria-pressed={index >= 0} disabled={index >= 0 || limit <= 0}
              className="relative space-y-1 rounded-xl p-1 text-left outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-pressed:inset-ring aria-pressed:inset-ring-brand"
              onClick={() => full ? setCandidate(item.id) : change(insert(ids, item.id, limit))}>
              {thumb(item)}
              <span className="block px-1 text-xs">{item.label}</span>
              {index >= 0 && <span className="absolute top-2 left-2 rounded-full bg-card px-2 py-1 text-xs">{num(index + 1)}</span>}
            </button>
          );
        })}
      </div>}
      {candidate !== undefined && <p role="status">{say.choose} · {byId.get(candidate)?.label}</p>}
      <ol className="divide-y divide-hairline" aria-label={say.picks}>
        {ids.map((id, i) => {
          const item = byId.get(id)!;
          return (
            <li key={id} className="flex flex-wrap items-center gap-x-2 py-1">
              <span className="text-xs text-ink-secondary tabular-nums">{num(i+1)}</span>
              <span className="min-w-20 flex-1">{item.label}</span>
              <div className="ml-auto flex items-center">
                {candidate !== undefined ?
                  <Button variant="outline" aria-label={`${say.swap} ${item.label}`} onClick={() => change(insert(ids, candidate, limit, id))}>{say.swap}</Button> :
                  <>
                    <Button variant="ghost" className="w-11" disabled={!i} aria-label={`${common.earlier} ${item.label}`} onClick={() => change(move(ids, i, -1))}><ArrowUp /></Button>
                    <Button variant="ghost" className="w-11" disabled={i === ids.length - 1} aria-label={`${common.later} ${item.label}`} onClick={() => change(move(ids, i, 1))}><ArrowDown /></Button>
                    <Button variant="ghost" aria-label={`${common.remove} ${item.label}`} onClick={() => change(ids.filter(key => key !== id))}>{common.remove}</Button>
                  </>}
              </div>
            </li>
          );
        })}
      </ol>
      {pick === undefined && left.length > 0 && <div>
        <p className="text-xs text-ink-secondary">{say.omitted}</p>
        {left.map(item => <Button key={item.id} variant="ghost" onClick={() => change([...ids, item.id])}>{say.include} · {item.label}</Button>)}
      </div>}
      {pick === undefined && ids.length > 0 && <div>
        <p className="mb-2 text-xs text-ink-secondary">{common.preview}</p>
        <ol className="grid grid-cols-2 gap-3 @md:grid-cols-4" aria-live="polite">
          {ids.map((id, i) => <li key={id} className="space-y-1 text-xs">{thumb(byId.get(id)!)}<span>{num(i+1)} · {byId.get(id)!.label}</span></li>)}
        </ol>
      </div>}
      <FileActions>
        {candidate !== undefined ? <Button variant="outline" onClick={() => setCandidate(undefined)}>{words.controls.cancel}</Button> :
          <>
            <Button variant="ghost" disabled={history.length < 2} onClick={() => { setHistory(history.slice(0,-1)); setDone(false); }}>{common.undo}</Button>
            <Button disabled={done || !ids.length || (pick !== undefined && !full)} onClick={() => run(async () => { await onSubmit(ids); setDone(true); })}>
              {pick === undefined ? done ? say.built : say.build : done ? common.saved : say.submit}
            </Button>
          </>}
      </FileActions>
    </Workspace>
  );
}
