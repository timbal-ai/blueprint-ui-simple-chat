import { GlyphButton } from "@/house/controls/glyph-button";
import { useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { UndoArrow, Download, ChevronLeft, ChevronRight, Image, FileText, X } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { SortableList } from "@/stacks/ui/sortable-list";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { insert } from "./sequence";
import { FileActions, Workspace } from "./workspace";

export interface ProofItem {
  id: string;
  label: string;
  description?: string;
  thumbnail?: ReactNode;
  preview?: ReactNode;
}
export type OrderedProofProps = FilePiece & {
  items: readonly ProofItem[];
  /** Supply a positive count for a contact sheet. Omit it to start with all pages included. */
  pick?: number;
  send?: boolean;
  onSubmit: Write<string[]>;
};

export function PdfPageAssembly(props: Omit<OrderedProofProps, "pick" | "send">) {
  return <OrderedProof {...props} />;
}

export function OrderedProof({ items, pick, send, onSubmit, ...props }: OrderedProofProps) {
  const { common, proof: say } = words.work.files;
  const [history, setHistory] = useState<string[][]>(() => [pick === undefined ? items.map((item) => item.id) : []]);
  const [candidate, setCandidate] = useState<string>();
  const [done, setDone] = useState(false);
  const { run, busy } = useFileAction();
  const byId = new Map(items.map((item) => [item.id, item]));
  const ids = history[history.length - 1].filter((id) => byId.has(id));
  const left = items.filter((item) => !ids.includes(item.id));
  const limit = pick ?? items.length;
  const full = ids.length === limit;
  function change(next: string[]) {
    setHistory([...history, next]);
    setCandidate(undefined);
    setDone(false);
  }
  const [active, setActive] = useState(ids[0]);
  const page = Math.max(0, ids.indexOf(active));
  const current = byId.get(ids[page]);
  const photos = pick !== undefined;
  const order = photos ? say.picks : say.order;
  const list = (
    <div className="space-y-3">
      <p className="flex flex-wrap justify-between gap-2 text-heading font-medium">
        {order}
        <span className="text-xs font-normal text-ink-secondary">{say.drag}</span>
      </p>
      {candidate && (
        <p role="status">
          {say.choose} · {byId.get(candidate)?.label}
        </p>
      )}
      <SortableList
        aria-label={order}
        numbered
        size="sm"
        disabled={busy}
        items={ids.map((id) => {
          const item = byId.get(id)!;
          return {
            id,
            textValue: item.label,
            label: <span className="text-sm font-medium text-ink">{item.label}</span>,
            description: item.description,
            leading: photos && <span className="block size-9 overflow-hidden rounded-md">{item.thumbnail}</span>,
            trailing: candidate ? (
              <Button
                variant="outline"
                size="sm"
                aria-label={`${say.swap} ${item.label}`}
                onClick={() => change(insert(ids, candidate, limit, id))}
              >
                {say.swap}
              </Button>
            ) : (
              <GlyphButton
                variant="ghost"
                size="sm"
                disabled={busy}
                label={`${common.remove} ${item.label}`}
                onClick={() => change(ids.filter((other) => other !== id))}
              >
                <X />
              </GlyphButton>
            ),
          };
        })}
        onItemsChange={(next) => change(next.map((item) => item.id))}
      />
      {photos &&
        items.slice(ids.length, limit).map((item, i) => (
          <p key={item.id} className="rounded-xl border border-dashed border-hairline p-4 text-xs text-ink-secondary">
            {num(ids.length + i + 1)} · {say.slot}
          </p>
        ))}
      {!photos && !!left.length && (
        <div>
          <p className="text-xs text-ink-secondary">{say.omitted}</p>
          {left.map((item) => (
            <Button key={item.id} variant="ghost" onClick={() => change([...ids, item.id])}>
              {say.include} · {item.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
  const submit = (confirm = false) =>
    run(async () => {
      await onSubmit(ids);
      setDone(true);
    }, confirm);
  const disabled = done || !ids.length || (photos && !full);
  const actions = (
    <>
      <p className="mr-auto text-xs text-ink-secondary">
        {photos && !full ? `${say.more} · ${num(limit - ids.length)}` : ids.map((id) => byId.get(id)?.label).join(" · ")}
      </p>
      {candidate ? (
        <Button variant="outline" onClick={() => setCandidate(undefined)}>
          {words.controls.cancel}
        </Button>
      ) : (
        <>
          {photos && history.length > 2 && (
            <Button variant="ghost" onClick={() => change([])}>
              {say.reset}
            </Button>
          )}
          <GlyphButton
            label={common.undo}
            variant="ghost"
            disabled={history.length < 2}
            onClick={() => {
              setHistory(history.slice(0, -1));
              setDone(false);
            }}
          >
            <UndoArrow />
          </GlyphButton>
          {send ? (
            <ConfirmButton
              title={say.confirm}
              label={done ? common.saved : `${say.send} · ${num(limit)}`}
              act={say.send}
              disabled={disabled}
              onConfirm={() => submit(true)}
            />
          ) : photos ? (
            <Button disabled={disabled} onClick={() => submit()}>
              {done ? common.saved : say.submit}
            </Button>
          ) : (
            <Button disabled={disabled} leadingIcon={<Download />} onClick={() => submit()}>
              {done ? say.built : say.build}
            </Button>
          )}
        </>
      )}
    </>
  );
  return (
    <Workspace
      {...props}
      busy={busy}
      icon={photos ? <Image /> : <FileText />}
      meta={`${order} · ${num(ids.length)} / ${num(limit)}`}
    >
      {!items.length ? (
        common.empty
      ) : (
        <div className="grid gap-4 @3xl:grid-cols-3">
          <div className="min-w-0 space-y-4 @3xl:col-span-2">
            {!!(photos || ids.length) && (
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-surface-sunken p-3 @2xl:grid-cols-4">
                {(photos ? items : ids.map((id) => byId.get(id)!)).map((item, i) => {
                  const index = ids.indexOf(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={photos ? index >= 0 : i === page}
                      className="relative flex min-w-0 flex-col gap-2 rounded-xl bg-card p-2 text-left inset-ring inset-ring-hairline hover:inset-ring-ink-secondary aria-pressed:inset-ring-brand"
                      onClick={() => {
                        if (!photos) setActive(item.id);
                        else if (index >= 0) change(ids.filter((id) => id !== item.id));
                        else if (full) setCandidate(item.id);
                        else change(insert(ids, item.id, limit));
                      }}
                    >
                      <span className="relative block w-full overflow-hidden rounded-lg">
                        {item.thumbnail ?? <FileText />}
                        {!photos && <span className="absolute right-2 bottom-2 text-xs text-ink-secondary">{num(i + 1)}</span>}
                      </span>
                      <span className="flex gap-2 px-1 pb-1 text-sm font-medium text-ink">
                        <span className="font-mono">{num(i + 1)}</span>
                        {item.label}
                      </span>
                      {photos && index >= 0 && (
                        <span className="absolute top-3 left-3 rounded-full bg-card px-2 py-1 text-xs">{num(index + 1)}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
            {!photos && list}
          </div>
          {photos ? (
            <div className="flex min-w-0 flex-col justify-between gap-5 rounded-2xl bg-surface-sunken p-4">
              {list}
              <div className="flex flex-wrap items-center justify-end gap-2">{actions}</div>
            </div>
          ) : (
            current && (
              <aside className="min-w-0 self-start rounded-2xl bg-surface-sunken p-4">
                <div className="mb-3 flex items-center gap-1">
                  <p aria-live="polite" className="mr-auto text-heading font-medium">
                    {common.preview} · {num(page + 1)} / {num(ids.length)}
                  </p>
                  <GlyphButton
                    variant="outline"
                    size="sm"
                    label={say.previous}
                    disabled={!page}
                    onClick={() => setActive(ids[page - 1])}
                  >
                    <ChevronLeft />
                  </GlyphButton>
                  <GlyphButton
                    variant="outline"
                    size="sm"
                    label={say.next}
                    disabled={page === ids.length - 1}
                    onClick={() => setActive(ids[page + 1])}
                  >
                    <ChevronRight />
                  </GlyphButton>
                </div>
                <div className="relative">
                  {current.preview ?? current.thumbnail ?? current.label}
                  <span className="absolute right-4 bottom-3 text-xs text-ink-secondary">{num(page + 1)}</span>
                </div>
              </aside>
            )
          )}
        </div>
      )}
      {!photos && <FileActions>{actions}</FileActions>}
    </Workspace>
  );
}
