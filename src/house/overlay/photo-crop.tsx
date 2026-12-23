import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Slider } from "@/house/controls/slider";
import { toast } from "@/house/controls/toast";
import { num, pct } from "@/house/format";
import { Refresh } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { clamp, cropBox, drawCrop, original, photoPath, type Crop } from "./media";
import "@/styles/overlay.css";

interface CropProps { source: Blob | string; label: string; onApply: (image: Blob) => void | Promise<void> }

export function PhotoCrop({ source, label, onApply }: CropProps) {
  const [loaded, setLoaded] = useState<{ source: Blob | string; photo?: HTMLImageElement }>();
  useEffect(() => {
    const url = typeof source === "string" ? photoPath(source) : URL.createObjectURL(source);
    const image = new Image();
    image.onload = () => setLoaded({ source, photo: image });
    image.onerror = () => setLoaded({ source });
    if (url) image.src = url;
    else queueMicrotask(() => image.onerror?.(new Event("error")));
    return () => {
      image.onload = image.onerror = null;
      if (url && typeof source !== "string") URL.revokeObjectURL(url);
    };
  }, [source]);
  if (loaded?.source !== source) return <div aria-busy className="mx-auto h-72 w-full max-w-md rounded-2xl bg-fill" />;
  const photo = loaded.photo;
  if (!photo) return <p role="alert">{words.parts.windows.photo.unavailable}</p>;
  return <Frame key={photo.src} photo={photo} label={label} onApply={onApply} />;
}

function Frame({ photo, label, onApply }: Omit<CropProps, "source"> & { photo: HTMLImageElement }) {
  const text = words.parts.windows.crop;
  const [crop, setCrop] = useState(original);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const thumb = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const box = cropBox(photo.naturalWidth, photo.naturalHeight, crop);
  const aspect = box.width / box.height;
  useEffect(() => {
    const frame = canvas.current?.parentElement;
    function stopScroll(event: WheelEvent) { if (!event.ctrlKey) event.preventDefault(); }
    frame?.addEventListener("wheel", stopScroll, { passive: false });
    return () => frame?.removeEventListener("wheel", stopScroll);
  }, []);
  useLayoutEffect(() => {
    drawCrop(canvas.current!, photo, crop, 1024);
    drawCrop(thumb.current!, photo, crop, 128);
  }, [crop, photo]);
  function update(patch: Partial<Crop>) {
    if (busy) return;
    const next = { ...crop, ...patch };
    const { x, y } = cropBox(photo.naturalWidth, photo.naturalHeight, next);
    setCrop({ ...next, x, y });
    setFailed(false);
  }
  function zoom(value: number) { update({ zoom: 2.5 + clamp(value - 2.5, 1.5) }); }
  async function apply() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const output = document.createElement("canvas");
      drawCrop(output, photo, crop);
      const blob = await new Promise<Blob | null>(resolve => output.toBlob(resolve, "image/png"));
      if (!blob) throw new Error();
      await onApply(blob);
    } catch {
      setFailed(true);
      toast.error(text.failed);
    } finally { setBusy(false); }
  }
  return (
    <section className="window-card mx-auto grid w-full max-w-md gap-3 p-4">
      <h2 className="text-heading font-medium">{label}</h2>
      <div className="grid h-64 place-items-center rounded-xl bg-surface-sunken p-3">
        <div className="crop-frame relative touch-none cursor-grab rounded-sm active:cursor-grabbing" role="group" aria-label={text.move} tabIndex={0}
          style={{ width: `min(100%, ${232 * aspect}px)`, aspectRatio: aspect }}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerMove={event => {
            const from = drag.current;
            if (!from || !event.isPrimary) return;
            const scale = box.width / event.currentTarget.getBoundingClientRect().width;
            update({ x: box.x + (event.clientX - from.x) * scale, y: box.y + (event.clientY - from.y) * scale });
            drag.current = { x: event.clientX, y: event.clientY };
          }}
          onLostPointerCapture={() => { drag.current = null; }}
          onWheel={event => { if (!event.ctrlKey) zoom(crop.zoom - Math.sign(event.deltaY) * 0.1); }}
          onKeyDown={event => {
            const step = event.shiftKey ? 10 : 1;
            switch (event.key) {
              case "ArrowLeft": update({ x: box.x - step }); break;
              case "ArrowRight": update({ x: box.x + step }); break;
              case "ArrowUp": update({ y: box.y - step }); break;
              case "ArrowDown": update({ y: box.y + step }); break;
              case "+": case "=": zoom(crop.zoom + 0.1); break;
              case "-": zoom(crop.zoom - 0.1); break;
              default: return;
            }
            event.preventDefault();
          }}>
          <canvas ref={canvas} className="absolute inset-0 size-full rounded-sm" />
        </div>
      </div>
      <div className="flex items-center justify-between gap-1">
        <SegmentedControl aria-label={text.ratio} size="sm" value={crop.ratio} onValueChange={ratio => update({ ratio })}
          options={["1:1", "4:5", "16:9", "original"].map(value => ({ value, label: value === "original" ? text.original : value }))} />
        <button type="button" className="window-icon" aria-label={text.rotate}
          onClick={() => update({ turns: (crop.turns + 1) % 4, x: -box.y, y: box.x })}><Refresh /></button>
      </div>
      <div className="flex items-center gap-4 text-xs tabular-nums">
        <div className="min-w-0 flex-1"><Slider aria-label={text.zoom} min={100} max={400} value={[Math.round(crop.zoom * 100)]} onValueChange={([n]) => zoom(n / 100)} /></div>
        {pct(crop.zoom)}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
        <canvas ref={thumb} className="size-10 rounded-full object-cover" />
        <span className="mr-auto text-xs text-ink-secondary">{num(box.width)} × {num(box.height)}</span>
        <div className="flex w-full flex-wrap justify-end gap-2 sm:w-auto">
          <Button variant="secondary" disabled={busy} onClick={() => update(original)}>{text.reset}</Button>
          <Button loading={busy} onClick={apply}>{text.apply}</Button>
        </div>
      </div>
      {failed && <p role="alert" className="text-body text-danger">{text.failed}</p>}
    </section>
  );
}
