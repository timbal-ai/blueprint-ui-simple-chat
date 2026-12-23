import { RecordLink } from "@/lib/record-link";
import { useBlockFilters } from "@/house/list/use-block-filters";
import { GlyphButton } from "@/house/controls/glyph-button";
import { BlockHeader } from "@/house/layout/block-header";
import { useRef, useState } from "react";
import { Avatar, AvatarGroup } from "@/stacks/ui/avatar";
import { toast } from "@/house/controls/toast";
import { cn } from "@/lib/utils";
import "@/styles/file-workspace.css";
import { dayMonth, num, pct } from "@/house/format";
import { FileText, Folder, Play, Pause, X, Check, Plus } from "@/house/icons";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { Button } from "@/stacks/ui/button";
import { useFileAction, withUndo, type Write, type FilePiece } from "./actions";
import { driveSize, driveUsage, queueStats } from "./drive-model";

export type DriveEntry = { id: string; name: string; owner: string; modified?: string } & (
  { children: readonly DriveEntry[] } | { bytes: number; href?: string; kind?: string }
);
export interface Transfer {
  id: string;
  name: string;
  sent: number;
  bytes: number;
  paused?: boolean;
  rate?: number;
  folder?: string;
  owner?: string;
}
export interface DriveFilters { path: string[] }
export interface FileBrowserProps extends FilePiece {
  /** Open a file on its own page; folders still change the current path. */
  rowHref?: (file: Extract<DriveEntry, { bytes: number }>) => string;
  /** Open the upload route for the current folder instead of a picker. */
  onNew?: (folder?: string) => void;
  /** Leave the title and upload action to the page. */
  page?: boolean;
  /** Keep the folder path in the address. */
  filters?: DriveFilters;
  /** Receive the path after opening a folder or breadcrumb. */
  onFiltersChange?: (next: DriveFilters) => void;
  entries: readonly DriveEntry[];
  used: number;
  capacity: number;
  uploads?: readonly Transfer[];
  people?: readonly string[];
  maxSize?: number;
  onSample?: Write<{ folder?: string }>;
  onUpload?: Write<{ files: File[]; folder?: string }>;
  onTransfer?: Write<{ files: Transfer[]; action: "pause" | "resume" | "cancel" | "restore" }>;
}

function Meter({ value }: { value: number }) {
  return (
    <span className="mt-1 block h-1 overflow-hidden rounded-full bg-fill">
      <span
        className="block h-full rounded-full bg-ink-secondary motion-safe:transition-all"
        style={{ width: `${100 * Math.max(0, Math.min(1, value))}%` }}
      />
    </span>
  );
}

export function FileBrowser({
  rowHref, onNew, page, filters, onFiltersChange,
  entries,
  used,
  capacity,
  people = [],
  uploads = [],
  onSample,
  onUpload,
  onTransfer,
  maxSize,
  label,
  subtitle,
  className,
}: FileBrowserProps) {
  const { common, drive: say } = words.work.files;
  const labels = words.parts.talk.drive;
  const usage = driveUsage(entries, used, labels.other);
  const shades = ["bg-ink", "bg-ink-secondary", "bg-ink-tertiary", "bg-icon-muted", "bg-ink/30"];
  const [{ path }, update] = useBlockFilters<DriveFilters>({ path: [] }, filters, onFiltersChange);
  const setPath = (path: string[]) => update({ path });
  const picker = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const { busy, run } = useFileAction();
  let rows = entries;
  const trail: DriveEntry[] = [];
  for (const id of path) {
    const folder = rows.find((entry) => entry.id === id);
    if (!folder || !("children" in folder)) break;
    trail.push(folder);
    rows = folder.children;
  }
  const current = trail.at(-1)?.id;
  const folders = rows.filter((row) => "children" in row).length;
  const total = rows.reduce((sum, row) => sum + (usage.sizes.get(row) ?? 0), 0);
  const free = capacity - used;
  const queue = queueStats(uploads);
  const loading = queue.pending.filter((file) => file.folder === current);
  function add(files: File[]) {
    if (!onUpload || !files.length) return;
    if (files.some((file) => maxSize && file.size > maxSize)) return toast.error(say.limitError);
    if (files.reduce((sum, file) => sum + file.size, 0) + queue.pending.reduce((sum, file) => sum + file.bytes, 0) > free)
      return toast.error(say.full);
    void run(() => onUpload({ files, folder: current }));
  }
  function control(files: Transfer[], action: "pause" | "resume" | "cancel") {
    if (!onTransfer) return;
    void run(async () => {
      await onTransfer({ files, action });
      if (action === "cancel") withUndo(say.cancel, () => run(() => onTransfer({ files, action: "restore" })));
    });
  }
  const panel = "min-w-0 rounded-(--r-card) bg-card shadow-(--shadow-surface)";
  return (
    <section
      aria-label={label}
      className={cn("@container file-workspace w-full min-w-0 text-body text-ink wrap-anywhere", className)}
    >
      <div className="grid gap-4 @4xl:grid-cols-10">
        <div className={cn(page ? "min-w-0" : panel, "flex flex-col @4xl:col-span-7")}>
          <BlockHeader
            page={page}
            className={page ? "pb-4" : "p-5"}
            title={label}
            mark={<Folder />}
            line={
              <>
                {subtitle}
                {!!people.length && ` · ${say.shared}: ${num(people.length)}`}
              </>
            }
            aside={
              <>
                {!!people.length && <AvatarGroup people={people.map((name) => ({ name }))} />}
                {!page && (onNew || onUpload) && (
                  <Button disabled={busy || free <= 0} leadingIcon={<Plus />} onClick={() => onNew ? onNew(current) : picker.current?.click()}>
                    {say.upload}
                  </Button>
                )}
                <input
                  ref={picker}
                  hidden
                  type="file"
                  multiple
                  onChange={(event) => {
                    add(Array.from(event.target.files ?? []));
                    event.target.value = "";
                  }}
                />
              </>
            }
          />
          <nav aria-label={label} className="flex min-h-12 flex-wrap items-center gap-2 border-y border-hairline px-5 py-2">
            <Folder className="size-4" />
            {[labels.root, ...trail.map((folder) => folder.name)].map((name, i) => (
              <span key={i} className="flex min-w-0 items-center gap-1">
                {i > 0 && <span className="text-ink-tertiary">/</span>}
                {i === trail.length ? (
                  <span aria-current="page">{name}</span>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => setPath(path.slice(0, i))}>
                    {name}
                  </Button>
                )}
              </span>
            ))}
            <span className="ml-auto text-xs text-ink-secondary">
              {!!folders && `${say.folders}: ${num(folders)} · `}
              {say.files}: {num(rows.length - folders)} · {driveSize(total)}
            </span>
          </nav>
          <div
            className="flex min-h-64 flex-1 flex-col overflow-y-auto p-3 @4xl:max-h-144"
            onDragOver={(event) => {
              if (onUpload) {
                event.preventDefault();
                setOver(true);
              }
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(event) => {
              event.preventDefault();
              setOver(false);
              add(Array.from(event.dataTransfer.files));
            }}
          >
            <div className="flex gap-3 px-2 pb-2 text-xs text-ink-secondary">
              <span className="flex-1">{labels.name}</span>
              <span className="hidden w-32 @2xl:block">{labels.owner}</span>
              <span className="hidden w-20 @2xl:block">{say.modified}</span>
              <span className="w-24 @2xl:w-32">{labels.size}</span>
            </div>
            {[...loading, ...rows].map((row) => {
              const folder = "children" in row;
              const upload = "sent" in row;
              const Icon = folder ? Folder : upload && row.paused ? Pause : FileText;
              const bytes = upload ? row.sent : (usage.sizes.get(row) ?? 0);
              const share = bytes / ((upload ? row.bytes : usage.total) || 1);
              const modified = upload ? say.now : row.modified ? dayMonth(row.modified) : "—";
              const face = (
                <>
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-sunken text-ink-secondary">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-sm font-medium text-ink">{row.name}</span>
                    <span className="block text-xs text-ink-secondary">
                      {folder
                        ? `${labels.items} · ${num(row.children.length)}`
                        : upload
                          ? `${row.paused ? say.paused : say.uploads} · ${pct(share)}`
                          : row.kind}
                    </span>
                    <span className="text-xs text-ink-secondary @2xl:hidden">
                      {row.owner} · {modified}
                    </span>
                  </span>
                  <span className="hidden w-32 items-center gap-2 text-body text-ink-secondary @2xl:flex">
                    {row.owner && <Avatar name={row.owner} size="xs" />}
                    {row.owner}
                  </span>
                  <span className="hidden w-20 text-xs text-ink-secondary @2xl:block">{modified}</span>
                  <span className="w-24 text-xs text-ink-secondary tabular-nums @2xl:w-32">
                    <span className="flex flex-wrap justify-between gap-1">
                      {driveSize(bytes)}
                      <span>{upload ? `/ ${driveSize(row.bytes)}` : pct(share)}</span>
                    </span>
                    <Meter value={share} />
                  </span>
                </>
              );
              const style = "flex min-h-14 w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-surface-sunken/60";
              const href = !folder && !upload && safeHref(row.href);
              return folder ? (
                <button
                  type="button"
                  key={row.id}
                  className={style}
                  onClick={() => setPath([...trail.map((item) => item.id), row.id])}
                >
                  {face}
                </button>
              ) : !upload && rowHref ? (
                <RecordLink key={row.id} className={style} to={rowHref(row)}>{face}</RecordLink>
              ) : href ? (
                <a key={row.id} className={style} href={safeHref(href) ?? undefined}>
                  {face}
                </a>
              ) : (
                <div key={row.id} className={style}>
                  {face}
                </div>
              );
            })}
            {!rows.length && !onUpload && common.empty}
            {onUpload && (
              <label
                className={cn(
                  "mt-2 flex min-h-28 flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-3 text-center has-focus-visible:ring-1 has-focus-visible:ring-brand",
                  over ? "border-brand" : "border-dash",
                )}
              >
                <input
                  type="file"
                  className="sr-only"
                  multiple
                  disabled={busy || free <= 0}
                  onChange={(event) => {
                    add(Array.from(event.target.files ?? []));
                    event.target.value = "";
                  }}
                />
                {free <= 0 ? say.full : say.drop}
                {maxSize && (
                  <span className="text-xs text-ink-secondary">
                    {say.limit} · {driveSize(maxSize)}
                  </span>
                )}
              </label>
            )}
            {!page && onSample && (
              <Button
                className="self-center"
                variant="ghost"
                disabled={busy || free <= queue.pending.reduce((sum, item) => sum + item.bytes, 0)}
                onClick={() => run(() => onSample({ folder: current }))}
              >
                {say.sample}
              </Button>
            )}
          </div>
        </div>
        <aside className="flex min-w-0 flex-col gap-4 @4xl:col-span-3">
          <div className={cn(panel, "flex-1 space-y-4 p-5")}>
            <h4 className="text-heading font-medium">{labels.storage}</h4>
            <p className="text-xs text-ink-secondary">
              <span className="text-figure font-medium tabular-nums text-ink">{driveSize(used)}</span> / {driveSize(capacity)}
            </p>
            <div className="flex h-3 overflow-hidden rounded-md bg-fill">
              {usage.kinds.map(([kind, bytes], i) => (
                <span
                  key={kind}
                  className={cn("rounded-sm border-r border-card", shades[i % shades.length])}
                  style={{ width: `${capacity > 0 ? (100 * bytes) / capacity : 0}%` }}
                />
              ))}
            </div>
            <p className="flex justify-between gap-1 text-xs text-ink-secondary">
              {free > 0 ? `${driveSize(free)} ${say.free}` : say.full}
              <span>
                {pct(used / (capacity || 1))} {say.used}
              </span>
            </p>
            {usage.kinds.map(([kind, bytes], i) => (
              <p key={kind} className="flex items-center gap-2 py-1 text-xs">
                <span className={cn("size-2 rounded-full", shades[i % shades.length])} />
                {kind}
                <span className="ml-auto">{driveSize(bytes)}</span>
                <span className="w-10 text-right text-ink-secondary">{pct(bytes / usage.total)}</span>
              </p>
            ))}
          </div>
          {!!uploads.length && (
            <div className={cn(panel, "space-y-3 p-5")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-heading font-medium">
                  {say.queue}{" "}
                  <span className="ml-1 inline-flex rounded-lg bg-surface-sunken px-2 py-1 align-middle text-xs font-normal text-ink-secondary tabular-nums">
                    <span className="sr-only">{say.complete} </span>
                    {num(uploads.length - queue.pending.length)} / {num(uploads.length)}
                  </span>
                </h4>
                {onTransfer && !!queue.pending.length && (
                  <GlyphButton
                    label={queue.active.length ? say.pauseAll : say.resumeAll}
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => (queue.active.length ? control(queue.active, "pause") : control(queue.pending, "resume"))}
                  >
                    {queue.active.length ? <Pause /> : <Play />}
                  </GlyphButton>
                )}
              </div>
              <p className="text-xs text-ink-secondary">
                {driveSize(queue.sent)} / {driveSize(queue.bytes)}
                {!!queue.rate && ` · ${driveSize(queue.rate)}/s · ${say.speed} ${num(queue.seconds)} s`}
              </p>
              <Meter value={queue.sent / (queue.bytes || 1)} />
              <ul className="max-h-52 space-y-2 overflow-y-auto">
                {uploads.map((file) => (
                  <li key={file.id} className="flex items-center gap-1 py-2">
                    <FileText className="hidden size-4 shrink-0 text-icon-muted @5xl:block" />
                    <div className="min-w-0 flex-1">
                      <p className="flex justify-between gap-1 text-sm font-medium text-ink">
                        {file.name}
                        <span className="text-xs font-normal text-ink-secondary">{pct(file.sent / (file.bytes || 1))}</span>
                      </p>
                      <p className="my-1 text-xs text-ink-secondary">
                        {file.paused && `${say.paused} · `}
                        {driveSize(file.sent)} / {driveSize(file.bytes)}
                      </p>
                      <div role="progressbar" aria-label={file.name} aria-valuenow={(100 * file.sent) / (file.bytes || 1)}>
                        <Meter value={file.sent / (file.bytes || 1)} />
                      </div>
                    </div>
                    {file.sent >= file.bytes ? (
                      <Check className="size-4" />
                    ) : (
                      onTransfer && (
                        <>
                          <GlyphButton
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            label={`${file.paused ? say.resume : say.pause} ${file.name}`}
                            onClick={() => control([file], file.paused ? "resume" : "pause")}
                          >
                            {file.paused ? <Play /> : <Pause />}
                          </GlyphButton>
                          <GlyphButton
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            label={`${say.cancel} ${file.name}`}
                            onClick={() => control([file], "cancel")}
                          >
                            <X />
                          </GlyphButton>
                        </>
                      )
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
