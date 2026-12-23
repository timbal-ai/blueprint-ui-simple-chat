/** A place as `[longitude, latitude]`, in degrees. */
export type LonLat = readonly [lng: number, lat: number];

/** A box of the globe, in degrees. */
export interface GeoBox {
  west: number;
  east: number;
  south: number;
  north: number;
}

/**
 * Land that is drawn away from where it is: an island group set in a corner
 * of the frame, as maps of a country often place it. Every shape vertex and
 * every point inside `box` is drawn at its place plus `shift`.
 */
export interface DottedMapInset {
  box: GeoBox;
  shift: LonLat;
}

/**
 * What a dotted map draws, supplied by the product: the frame (the whole
 * shape and a little sea round it), the land as closed rings of `[lng, lat]`,
 * and the insets. The precision of a hint is enough: a hand-drawn outline of
 * a few kilometres.
 */
export interface DottedMapOutline {
  frame: GeoBox;
  shapes: readonly (readonly LonLat[])[];
  insets?: readonly DottedMapInset[];
}

const inBox = (box: GeoBox, lng: number, lat: number) => lng >= box.west && lng <= box.east && lat >= box.south && lat <= box.north;

/** Where a place is drawn: moved by its inset's shift when it falls in one. */
export function placed(outline: DottedMapOutline, lng: number, lat: number): LonLat {
  const inset = outline.insets?.find((item) => inBox(item.box, lng, lat));
  return inset ? [lng + inset.shift[0], lat + inset.shift[1]] : [lng, lat];
}

/** Width over height of the frame on screen: degrees of longitude shrink with the cosine of the frame's middle latitude. */
export function aspectOf(outline: DottedMapOutline): number {
  const { west, east, south, north } = outline.frame;
  const k = Math.cos((((south + north) / 2) * Math.PI) / 180);
  return ((east - west) * k) / (north - south);
}

/** A place as fractions of the frame (0 to 1 from the left and from the top), or null when it falls outside the frame. */
export function project(outline: DottedMapOutline, lng: number, lat: number): { x: number; y: number } | null {
  const [x, y] = placed(outline, lng, lat);
  const { west, east, south, north } = outline.frame;
  if (!inBox(outline.frame, x, y)) return null;
  return { x: (x - west) / (east - west), y: (north - y) / (north - south) };
}

const drawnShapes = new WeakMap<DottedMapOutline, LonLat[][]>();

/** The rings as drawn, insets moved, kept per outline. */
function shapesOf(outline: DottedMapOutline): LonLat[][] {
  const cached = drawnShapes.get(outline);
  if (cached) return cached;
  const shapes = outline.shapes.map((ring) => ring.map(([lng, lat]) => placed(outline, lng, lat)));
  drawnShapes.set(outline, shapes);
  return shapes;
}

/** Even-odd ray cast: is the place inside the ring. */
function inside(ring: readonly LonLat[], lng: number, lat: number): boolean {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/**
 * Whether a place falls on the outline's land, or within `slack` degrees of
 * it (a port on a hand-drawn coast). A place at sea or past the frame is not
 * drawn; the page still counts it.
 */
export function onLand(outline: DottedMapOutline, lng: number, lat: number, slack = 0): boolean {
  const [x, y] = placed(outline, lng, lat);
  if (!inBox(outline.frame, x, y)) return false;
  const shapes = shapesOf(outline);
  const probes: LonLat[] = [[x, y]];
  if (slack > 0) {
    for (let step = 0; step < 8; step += 1) {
      const angle = (step * Math.PI) / 4;
      probes.push([x + Math.cos(angle) * slack, y + Math.sin(angle) * slack]);
    }
  }
  return probes.some(([px, py]) => shapes.some((ring) => inside(ring, px, py)));
}

/** A box in pixels. */
export interface PixelBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * A map drawn larger than its box and cut by the box's top and right edges,
 * as a page's corner cuts it. `zoom` is the frame's width over the box's;
 * `bleed` is how much of the frame runs past the right and the top edge, as
 * shares of it; `inset` keeps every point that far, in pixels, inside the
 * box's edges, so the window moves (and zooms out) before it loses one.
 * `aspect` is the box's width over its height (default the frame's).
 */
export interface DottedMapCrop {
  zoom: number;
  bleed?: readonly [right: number, top: number];
  inset?: { top?: number; right?: number; bottom?: number; left?: number };
  aspect?: number;
}

/** The frame's width and the box's place in it, in pixels, for a box `width` × `height` and points as fractions of the frame. */
export function cropView(outline: DottedMapOutline, width: number, height: number, crop: DottedMapCrop, points: readonly { x: number; y: number }[]): { frame: number; window: PixelBox } {
  const aspect = aspectOf(outline);
  const inset = { top: 0, right: 0, bottom: 0, left: 0, ...crop.inset };
  const room = { x: Math.max(1, width - inset.left - inset.right), y: Math.max(1, height - inset.top - inset.bottom) };
  let frame = Math.max(1, width * crop.zoom);
  if (points.length) {
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const spanX = Math.max(...xs) - Math.min(...xs);
    const spanY = Math.max(...ys) - Math.min(...ys);
    // Points too far apart for the box zoom it out, past the whole frame if need be: a point is never cut.
    if (spanX > 0) frame = Math.min(frame, room.x / spanX);
    if (spanY > 0) frame = Math.min(frame, (room.y * aspect) / spanY);
  }
  const tall = frame / aspect;
  const [bleedRight = 0, bleedTop = 0] = crop.bleed ?? [];
  let left = frame * (1 - bleedRight) - width;
  let top = tall * bleedTop;
  if (points.length) {
    const xs = points.map((point) => point.x * frame);
    const ys = points.map((point) => point.y * tall);
    left = Math.min(Math.max(left, Math.max(...xs) - width + inset.right), Math.min(...xs) - inset.left);
    top = Math.min(Math.max(top, Math.max(...ys) - height + inset.bottom), Math.min(...ys) - inset.top);
  }
  return { frame, window: { left, top, width, height } };
}

/**
 * The land as one SVG path of zero-length strokes, one per dot, for a frame
 * `width` px wide: a staggered lattice `pitch` px apart (rows at the height
 * of an equilateral triangle), kept where it falls on land. Drawn with a
 * round cap, each stroke is a dot as wide as the stroke. With a `window`,
 * only the dots inside it, placed from its top left corner.
 */
export function dotLattice(outline: DottedMapOutline, width: number, pitch: number, window?: PixelBox): string {
  if (width <= 0 || pitch <= 0) return "";
  const height = width / aspectOf(outline);
  const view = window ?? { left: 0, top: 0, width, height };
  const { west, east, south, north } = outline.frame;
  const shapes = shapesOf(outline);
  const row = pitch * (Math.sqrt(3) / 2);
  const round = (value: number) => Math.round(value * 10) / 10;
  let d = "";
  const first = Math.max(0, Math.ceil((view.top - row / 2) / row));
  for (let r = first, y = row / 2 + first * row; y < Math.min(height, view.top + view.height); r += 1, y += row) {
    const lat = north - (y / height) * (north - south);
    const offset = pitch / 2 + (r % 2) * (pitch / 2);
    const start = Math.max(0, Math.ceil((view.left - offset) / pitch));
    for (let x = offset + start * pitch; x < Math.min(width, view.left + view.width); x += pitch) {
      const lng = west + (x / width) * (east - west);
      if (shapes.some((ring) => inside(ring, lng, lat))) d += `M${round(x - view.left)} ${round(y - view.top)}h0`;
    }
  }
  return d;
}
