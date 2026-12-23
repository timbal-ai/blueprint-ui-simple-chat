import { isLocalImage, safeHref } from "@/lib/safe-url";

export function photoPath(value?: string) {
  const path = safeHref(value);
  return path?.startsWith("/") && isLocalImage(path) ? path : undefined;
}

export interface Crop {
  x: number;
  y: number;
  zoom: number;
  turns: number;
  ratio: string;
}

export const original: Crop = { x: 0, y: 0, zoom: 1, turns: 0, ratio: "1:1" };
export const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/** Pan is measured in source pixels, along the axes of the rotated image. */
export function cropBox(width: number, height: number, crop: Crop) {
  const [w, h] = crop.turns % 2 ? [height, width] : [width, height];
  const [a, b] = crop.ratio.split(":").map(Number);
  const aspect = a / b || w / h;
  const zoom = Math.max(1, Math.min(4, crop.zoom));
  const cw = Math.max(1, Math.round(Math.min(w, h * aspect) / zoom));
  const ch = Math.max(1, Math.round(Math.min(h, w / aspect) / zoom));
  return { width: cw, height: ch, x: clamp(crop.x, (w - cw) / 2), y: clamp(crop.y, (h - ch) / 2) };
}

export function drawCrop(canvas: HTMLCanvasElement, photo: HTMLImageElement, crop: Crop, limit = Infinity) {
  const box = cropBox(photo.naturalWidth, photo.naturalHeight, crop);
  const scale = Math.min(1, limit / Math.max(box.width, box.height));
  canvas.width = Math.max(1, Math.round(box.width * scale));
  canvas.height = Math.max(1, Math.round(box.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error();
  ctx.scale(canvas.width / box.width, canvas.height / box.height);
  ctx.translate(box.width / 2 + box.x, box.height / 2 + box.y);
  ctx.rotate(crop.turns * Math.PI / 2);
  ctx.drawImage(photo, -photo.naturalWidth / 2, -photo.naturalHeight / 2);
}
