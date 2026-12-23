import { useRef, useState, type ReactNode } from "react";
import { useFocusTrap } from "@/house/controls/focus-trap";
import { toast } from "@/house/controls/toast";
import { num, pct } from "@/house/format";
import { ChevronLeft, ChevronRight, Download, Minus, Plus, X } from "@/house/icons";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { Button } from "@/stacks/ui/button";
import { clamp, photoPath } from "./media";
import "@/styles/modal.css";
import "@/styles/overlay.css";

export type ViewerPhoto = { label: string; thumbnail?: ReactNode } & (
  { path: string; content?: never } | { path?: never; content: ReactNode }
);
interface ViewerProps {
  photos: readonly ViewerPhoto[];
  initial?: number;
  onClose: () => void;
  onShare?: (item: ViewerPhoto) => void | Promise<void>;
  download?: boolean;
}

function Picture({ item }: { item: ViewerPhoto }) {
  const [failed, setFailed] = useState(false);
  const path = photoPath(item.path);
  if (item.content) return item.content;
  if (!path || failed) return <span role="status">{words.parts.windows.photo.unavailable}</span>;
  return <img src={path} alt={item.label} onError={() => setFailed(true)} draggable={false} />;
}

/** Mount while open. A trusted slot may supply media controls and a separate thumbnail. */
export function PhotoViewer({ photos, initial = 0, onClose, onShare, download }: ViewerProps) {
  const text = words.parts.windows.photo;
  const [index, setIndex] = useState(initial);
  const current = Math.max(0, Math.min(index, photos.length - 1));
  const item = photos[current];
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null);
  useFocusTrap(panel, onClose);
  function scale(value: number) {
    setZoom(Math.min(4, Math.max(1, value)));
    setPan({ x: 0, y: 0 });
  }
  function go(next: number) {
    if (!photos.length) return;
    scale(1);
    setIndex((next + photos.length) % photos.length);
  }
  function move(x: number, y: number) {
    const node = stage.current;
    if (!node) return;
    setPan({ x: clamp(x, node.clientWidth * (zoom - 1) / 2), y: clamp(y, node.clientHeight * (zoom - 1) / 2) });
  }
  return (
    <dialog className="modal-window" aria-label={item?.label ?? text.unavailable} onCancel={event => { event.preventDefault(); onClose(); }}>
      <div ref={panel} tabIndex={-1} className="photo-window flex h-full flex-col gap-2 p-3 text-body outline-none sm:p-6"
        onKeyDown={event => {
          if (event.ctrlKey || event.metaKey || (event.target as HTMLElement).closest("video,input")) return;
          switch (event.key) {
            case "ArrowLeft": if (event.shiftKey) move(pan.x - 12, pan.y); else go(current - 1); break;
            case "ArrowRight": if (event.shiftKey) move(pan.x + 12, pan.y); else go(current + 1); break;
            case "ArrowUp": move(pan.x, pan.y - 12); break;
            case "ArrowDown": move(pan.x, pan.y + 12); break;
            case "+": case "=": scale(zoom + 0.5); break;
            case "-": scale(zoom - 0.5); break;
            case "0": scale(1); break;
            default: return;
          }
          event.preventDefault();
        }}>
        <div className="flex flex-wrap items-center gap-1 tabular-nums">
          <span className="mr-auto">{item && `${num(current + 1)} / ${num(photos.length)}`}</span>
          <button type="button" className="window-icon" aria-label={text.farther} disabled={zoom === 1} onClick={() => scale(zoom - 0.5)}><Minus /></button>
          {pct(zoom)}
          <button type="button" className="window-icon" aria-label={text.closer} disabled={zoom === 4} onClick={() => scale(zoom + 0.5)}><Plus /></button>
          {download && photoPath(item?.path) && <a className="window-icon" aria-label={text.download} download href={safeHref(item.path) ?? undefined}><Download /></a>}
          {item && onShare && <Button variant="secondary" onClick={async () => {
            try { await onShare(item); } catch { toast.error(words.parts.windows.actions.failed); }
          }}>{text.share}</Button>}
          <button className="window-icon" type="button" aria-label={words.controls.close} onClick={onClose}><X /></button>
        </div>
        <div ref={stage} className="relative min-h-32 flex-1 touch-none overflow-hidden rounded-xl select-none"
          onDoubleClick={() => scale(zoom > 1 ? 1 : 2)}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("video,button,a")) return;
            start.current = { x: event.clientX, y: event.clientY, dx: pan.x, dy: pan.y };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            const p = start.current;
            if (event.isPrimary && p && zoom > 1) move(p.dx + event.clientX - p.x, p.dy + event.clientY - p.y);
          }}
          onLostPointerCapture={() => { start.current = null; }}
          onPointerUp={event => {
            if (!event.isPrimary || !start.current || zoom > 1) return;
            const dx = event.clientX - start.current.x;
            if (Math.abs(dx) > Math.max(45, Math.abs(event.clientY - start.current.y))) go(current - Math.sign(dx));
          }}>
          <div className="photo-stage grid size-full place-items-center" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
            {item ? <Picture item={item} key={item.path ?? current} /> : text.unavailable}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <button type="button" className="window-icon" disabled={photos.length < 2} aria-label={text.previous} onClick={() => go(current - 1)}><ChevronLeft /></button>
          <p aria-live="polite" className="truncate">{item?.label}</p>
          <button type="button" className="window-icon" disabled={photos.length < 2} aria-label={text.next} onClick={() => go(current + 1)}><ChevronRight /></button>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {photos.map((photo, i) => <button key={i} type="button" aria-label={photo.label} onClick={() => go(i)}
            aria-current={current === i} className="photo-thumb h-11 w-16 overflow-hidden rounded-lg opacity-60 aria-current:opacity-100 aria-current:outline">
            {photo.thumbnail ?? (photo.path ? <Picture item={photo} /> : num(i + 1))}
          </button>)}
        </div>
      </div>
    </dialog>
  );
}
