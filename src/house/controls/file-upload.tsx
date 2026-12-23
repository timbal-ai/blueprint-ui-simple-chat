import { useRef, useState } from "react";

import { pct } from "@/house/format";
import { File as FileIcon, Info, Refresh, Tick, Upload, X } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { uploadExtension, uploadSize, useFileUpload, type UploadEntry, type UploadOptions } from "./file-upload-model";
import "@/styles/file-upload.css";

export interface FileUploadProps extends UploadOptions {
  title?: string;
  hint?: string;
  className?: string;
}

function FileDetails({ item }: { item: UploadEntry }) {
  const { file, error, progress, status } = item;
  const say = words.inputs;
  const sending = status === "sending";
  const size = uploadSize(file.size);
  const extension = uploadExtension(file);
  return (
    <>
      <span aria-hidden className="upload-mark" data-extension={extension}>
        <FileIcon className="size-5" strokeWidth={1.125} />
        <span>{extension}</span>
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-sm leading-5 font-medium">{file.name}</span>
          {sending ? (
            <span className="text-ink-secondary tabular-nums">{pct(progress / 100)}</span>
          ) : error ? (
            <Info aria-hidden className="size-4 shrink-0 rotate-180 text-(--tone-danger-fg)" strokeWidth={1.125} />
          ) : (
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-(--tone-success-chip) text-(--tone-success-chip-on)">
              <Tick aria-hidden className="size-4" />
            </span>
          )}
        </div>
        <p className={cn("wrap-anywhere text-xs tabular-nums", error ? "text-(--tone-danger-fg)" : "text-ink-secondary")}>
          {sending ? say.progress(uploadSize(Math.round(file.size * progress / 100)), size)
            : error ? `${error} · ${size}` : `${size} · ${status === "uploaded" ? say.uploaded : say.ready}`}
        </p>
        {sending && (
          <div role="progressbar" aria-label={say.uploading(file.name)} aria-valuenow={progress}
            className="mt-1 h-1 rounded-full bg-(--track)">
            <span className="block h-full rounded-full bg-ink" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
    </>
  );
}

/** Local files are only passed to the caller. If it supplies an upload,
 * every row gets its own progress, cancellation and retry lifecycle. */
export function FileUpload({ title, hint, className, ...options }: FileUploadProps) {
  const { disabled, multiple = true, accept } = options;
  const say = words.inputs;
  const { entries, notice, add, retry, remove } = useFileUpload(options);
  const input = useRef<HTMLInputElement>(null);
  const browse = useRef<HTMLButtonElement>(null);
  const [drag, setDrag] = useState(false);

  return (
    <div className={cn("upload-input flex w-full min-w-0 flex-col gap-3 text-body text-ink", className)}>
      <button type="button" ref={browse} disabled={disabled} data-active={drag && !disabled || undefined}
        className="upload-target flex w-full flex-col items-center gap-3 bg-surface-sunken px-6 py-8 text-center disabled:opacity-50"
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
          setDrag(!disabled);
        }}
        onDragLeave={(event) => {
          if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setDrag(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDrag(false);
          add(event.dataTransfer.files);
        }}>
        <span className="grid size-11 place-items-center rounded-full bg-card shadow-(--shadow-btn-secondary-face)">
          <Upload aria-hidden className="size-4 scale-115" strokeWidth={1} />
        </span>
        <span className="flex max-w-full flex-col gap-0.5 wrap-anywhere">
          <span className="text-sm leading-5 font-medium">{drag && !disabled ? say.drop : title ?? say.browse}</span>
          {hint && <span className="text-ink-secondary">{hint}</span>}
        </span>
      </button>
      <input ref={input} type="file" tabIndex={-1} aria-hidden className="sr-only" disabled={disabled}
        multiple={multiple} accept={accept} onChange={(event) => {
          add(event.currentTarget.files);
          event.currentTarget.value = "";
        }} />
      {entries.length > 0 && (
        <ul aria-label={say.files} className="flex flex-col gap-2">
          {entries.map((item) => (
            <li key={item.id} data-error={!!item.error || undefined}
              className="flex min-w-0 items-center gap-3 rounded-xl bg-card py-2.5 pr-2 pl-2.5">
              <FileDetails item={item} />
              {item.status === "failed" && (
                <button type="button" disabled={disabled} aria-label={say.retry(item.file.name)} onClick={() => void retry(item)}>
                  <Refresh className="size-4" aria-hidden />
                </button>
              )}
              <button type="button" disabled={disabled}
                aria-label={item.status === "sending" ? say.cancel(item.file.name) : say.remove(item.file.name)}
                onClick={(event) => {
                  const row = event.currentTarget.closest("li");
                  const next = row?.nextElementSibling ?? row?.previousElementSibling;
                  (next?.querySelector<HTMLButtonElement>("button:last-child") ?? browse.current)?.focus({ preventScroll: true });
                  remove(item);
                }}>
                <X className="size-4" strokeWidth={1.125} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <span className="sr-only" role="status">{notice}</span>
    </div>
  );
}
