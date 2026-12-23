import { useState } from "react";
import { uploadSize } from "@/house/controls/file-upload-model";
import { num, pct } from "@/house/format";
import { FileText, Folder } from "@/house/icons";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { Button } from "@/stacks/ui/button";
import { Workspace } from "./workspace";
import type { FilePiece } from "./actions";
import { driveUsage } from "./drive-model";

export type DriveEntry = { id: string; name: string; owner: string } & (
  { children: readonly DriveEntry[] } | { bytes: number; href: string; kind?: string }
);
export interface FileBrowserProps extends FilePiece {
  entries: readonly DriveEntry[];
  used: number;
  capacity: number;
  uploads?: readonly { id: string; name: string; sent: number; bytes: number }[];
}

export function FileBrowser({ entries, used, capacity, uploads = [], ...props }: FileBrowserProps) {
  const { common, drive: say } = words.work.files;
  const labels = words.parts.talk.drive;
  const usage = driveUsage(entries,used,labels.other);
  const shades = ["bg-ink","bg-ink-secondary","bg-ink-tertiary","bg-icon-muted"];
  const [path, setPath] = useState<string[]>([]);
  let rows = entries;
  const trail: DriveEntry[] = [];
  for (const id of path) {
    const folder = rows.find(entry => entry.id === id);
    if (!folder || !("children" in folder)) break;
    trail.push(folder);
    rows = folder.children;
  }
  const free = capacity - used;
  const prefix = trail.map(folder => folder.id);
  return (
    <Workspace {...props} meta={free > 0 ? `${uploadSize(free)} ${say.free}` : say.full}>
      <nav aria-label={props.label} className="flex flex-wrap items-center gap-1">
        {[labels.root,...trail.map(folder => folder.name)].map((name,i) => <span key={i} className="flex min-w-0 items-center gap-1">
          {i > 0 && <span aria-hidden className="text-ink-tertiary">/</span>}
          {i === trail.length ? <span aria-current="page" className="font-medium">{name}</span> :
            <Button size="sm" variant="ghost" className="h-auto! whitespace-normal!" onClick={() => setPath(prefix.slice(0,i))}>{name}</Button>}
        </span>)}
      </nav>
      <ul className="divide-y divide-hairline">
        {!!rows.length && <li aria-hidden className="flex gap-3 px-2 pb-2 text-xs text-ink-secondary">
          <span className="flex-1">{labels.name}</span><span className="hidden w-32 @md:block">{labels.owner}</span><span className="w-20 text-right">{labels.size}</span>
        </li>}
        {rows.map(row => {
          const folder = "children" in row;
          const Icon = folder ? Folder : FileText;
          const safeLink = folder ? null : safeHref(row.href);
          const bytes = usage.sizes.get(row) ?? 0;
          const face = <>
            <Icon aria-hidden className="size-5 shrink-0 text-icon-muted" />
            <span className="flex min-w-0 flex-1 flex-col gap-x-3 @md:flex-row @md:items-center">
              <span className="flex-1">{row.name}{folder && <span className="block text-xs text-ink-secondary">{labels.items} · {num(row.children.length)}</span>}</span>
              <span className="text-xs text-ink-secondary @md:w-32">{row.owner}</span>
            </span>
            <span className="w-20 text-right text-xs text-ink-secondary tabular-nums">{uploadSize(bytes)}
              <span className="mt-1 block h-1 rounded-full bg-fill"><span className="block h-full rounded-full bg-ink-secondary" style={{width:`${usage.total ? bytes/usage.total*100 : 0}%`}} /></span>
            </span>
          </>;
          const style = "flex min-h-12 w-full items-center gap-2 rounded-xl px-2 py-2 text-left outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand";
          return <li key={row.id}>
            {folder ? <button type="button" className={style} onClick={() => setPath([...prefix,row.id])}>{face}</button> :
              safeLink ? <a href={safeLink} className={style}>{face}</a> : <span className={style}>{face}</span>}
          </li>;
        })}
      </ul>
      {!rows.length && common.empty}
      {!!uploads.length && <div className="space-y-3 border-t border-hairline pt-3">
        <p className="text-xs text-ink-secondary">{say.uploads}</p>
        {uploads.map(file => {
          const percent = file.bytes > 0 ? Math.min(100, Math.max(0, file.sent / file.bytes * 100)) : 0;
          return <div key={file.id} className="space-y-2">
            <p className="flex flex-wrap justify-between gap-2">{file.name}<span className="text-xs text-ink-secondary tabular-nums">{uploadSize(file.sent)} / {uploadSize(file.bytes)} · {pct(percent/100)}</span></p>
            <div role="progressbar" aria-label={file.name} aria-valuenow={percent} className="h-1 overflow-hidden rounded-full bg-fill"><div className="h-full bg-brand" style={{width: `${percent}%`}} /></div>
          </div>;
        })}
      </div>}
      <div className="space-y-3 border-t border-hairline pt-3">
        <p className="flex flex-wrap justify-between gap-2 font-medium">{labels.storage}<span>{uploadSize(used)} / {uploadSize(capacity)}</span></p>
        <div className="flex h-2 overflow-hidden rounded-full bg-fill">
          {usage.kinds.map(([kind,bytes],i) => <span key={kind} className={shades[i%shades.length]}
            style={{width:`${capacity > 0 && usage.total ? bytes/usage.total*Math.min(1,used/capacity)*100 : 0}%`}} />)}
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-secondary">
          {usage.kinds.map(([kind,bytes],i) => <span key={kind} className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${shades[i%shades.length]}`} />{kind} · {uploadSize(bytes)}
          </span>)}
        </div>
      </div>
    </Workspace>
  );
}
