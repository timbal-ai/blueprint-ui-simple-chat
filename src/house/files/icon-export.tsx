import { Button } from "@/stacks/ui/button";
import { useRef, useState } from "react";
import { Download, Image } from "@/house/icons";
import { cn } from "@/lib/utils";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Checkbox } from "@/stacks/ui/checkbox";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { toggle } from "./document-model";
import { downloadArchive, iconArchive, manifest, sizes, type IconSize } from "./icon-package";
import { FileActions, Workspace } from "./workspace";

export interface IconExportProps extends FilePiece {
  name: string;
  initial?: readonly IconSize[];
  /** Paint local artwork at native resolution. The same pixels go into the download. */
  draw: (context: CanvasRenderingContext2D, size: IconSize) => void;
  onDownload?: Write<Blob>;
}

export function IconExport({ draw, name, initial = sizes, onDownload, ...props }: IconExportProps) {
  const say = words.work.files.assets;
  const [selected, setSelected] = useState<IconSize[]>([...initial]);
  const canvases = useRef(new Map<IconSize, HTMLCanvasElement>());
  const { busy, run } = useFileAction();
  const files = manifest(name, selected);
  function png(size: IconSize) {
    return new Promise<Blob>((resolve, reject) => {
      const canvas = canvases.current.get(size);
      if (!canvas) return reject();
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/png");
    });
  }
  const archive = `${name.replace(/[^a-z0-9_-]+/gi, "-") || "icon"}.zip`;
  const uses = { 16: say.tab, 32: say.pin, 64: say.app };
  return (
    <Workspace
      subtitle={`${name} · PNG`}
      {...props}
      busy={busy}
      icon={<Image />}
      meta={`${say.chosen} · ${num(files.length)} / ${num(sizes.length)}`}
    >
      <div className="grid gap-3 @lg:grid-cols-3">
        {sizes.map((size) => (
          <div
            key={size}
            className={cn(
              "relative rounded-2xl bg-surface-sunken p-3 has-focus-visible:ring-1 has-focus-visible:ring-brand",
              selected.includes(size) && "inset-ring inset-ring-brand",
            )}
          >
            <div className="mb-3 flex h-24 items-center justify-center rounded-xl bg-card">
              <canvas
                aria-label={`${name} ${num(size)} px`}
                width={size}
                height={size}
                ref={(canvas) => {
                  const context = canvas?.getContext("2d");
                  if (!context || !canvas) return;
                  context.reset();
                  draw(context, size);
                  canvases.current.set(size, canvas);
                  return () => {
                    canvases.current.delete(size);
                  };
                }}
              />
            </div>
            <Checkbox
              className="after:absolute after:inset-0"
              label={
                <span className="text-sm font-medium text-ink">
                  {num(size)} × {num(size)} px
                </span>
              }
              description={uses[size]}
              checked={selected.includes(size)}
              onCheckedChange={() => setSelected(toggle(selected, size))}
            />
          </div>
        ))}
      </div>
      <div className="space-y-2 rounded-2xl bg-surface-sunken p-4">
        <p className="mb-3 flex flex-wrap justify-between gap-2 text-heading font-medium">
          {say.manifest}
          <span className="text-xs font-normal text-ink-secondary">{say.index}</span>
        </p>
        {files.map((file) => (
          <div key={file.name} className="flex flex-wrap items-center gap-3 rounded-lg bg-card px-4 py-3">
            <canvas
              aria-hidden
              width={16}
              height={16}
              ref={(node) => {
                const context = node?.getContext("2d");
                if (context) {
                  context.reset();
                  draw(context, 16);
                }
              }}
            />
            <span className="font-mono text-sm font-medium text-ink">{file.name}</span>
            <span className="ml-auto text-xs text-ink-secondary tabular-nums">
              {num(file.width)} × {num(file.height)} px · PNG
            </span>
          </div>
        ))}
        {!files.length && <p className="text-ink-secondary">{say.choose}</p>}
      </div>
      <FileActions>
        <span className="mr-auto text-xs text-ink-secondary">
          {archive} · {num(files.length)} PNG
        </span>
        <Button
          leadingIcon={<Download />}
          disabled={!files.length}
          onClick={() =>
            run(async () => {
              const blob = await iconArchive(files, png);
              if (onDownload) await onDownload(blob);
              else downloadArchive(blob, archive);
            })
          }
        >
          {say.download}
        </Button>
      </FileActions>
    </Workspace>
  );
}
