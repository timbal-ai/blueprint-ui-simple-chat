import { useRef, useState } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { toggle } from "./document-model";
import { downloadArchive, iconArchive, manifest, sizes, type IconSize } from "./icon-package";
import { FileActions, Workspace } from "./workspace";

export interface IconExportProps extends FilePiece {
  name: string;
  /** Paint local artwork at native resolution. The same pixels go into the download. */
  draw: (context: CanvasRenderingContext2D, size: IconSize) => void;
  onDownload?: Write<Blob>;
}

export function IconExport({ draw, name, onDownload = downloadArchive, ...props }: IconExportProps) {
  const say = words.work.files.assets;
  const [selected, setSelected] = useState<IconSize[]>([...sizes]);
  const canvases = useRef(new Map<IconSize, HTMLCanvasElement>());
  const { busy, run } = useFileAction();
  const files = manifest(name, selected);
  function png(size: IconSize) {
    return new Promise<Blob>((resolve,reject) => {
      const canvas = canvases.current.get(size);
      if (!canvas) return reject();
      canvas.toBlob(blob => blob ? resolve(blob) : reject(), "image/png");
    });
  }
  return (
    <Workspace {...props} busy={busy}>
      <div className="grid grid-cols-3 gap-2">
        {sizes.map(size => (
          <div key={size} className="flex flex-col items-center">
            <div className="flex h-24 w-full items-center justify-center rounded-xl bg-surface-sunken">
              <canvas aria-label={`${name} ${num(size)} px`} width={size} height={size} ref={canvas => {
                if (!canvas) return;
                const context = canvas.getContext("2d");
                if (!context) return;
                context.reset();
                draw(context, size);
                canvases.current.set(size, canvas);
                return () => { canvases.current.delete(size); };
              }} />
            </div>
            <Checkbox className="min-h-11 py-3" label={`${num(size)} px`} checked={selected.includes(size)} onCheckedChange={() => setSelected(toggle(selected,size))} />
          </div>
        ))}
      </div>
      {!!files.length && <div className="space-y-2">
        <p className="text-xs text-ink-secondary">{say.manifest} · manifest.json</p>
        {files.map(file => <p key={file.name} className="flex justify-between gap-2">{file.name}<span className="text-ink-secondary tabular-nums">{num(file.width)} × {num(file.height)}</span></p>)}
      </div>}
      <FileActions>
        <Button disabled={!files.length} onClick={() => run(async () => onDownload(await iconArchive(files,png)))}>{say.download}</Button>
      </FileActions>
    </Workspace>
  );
}
