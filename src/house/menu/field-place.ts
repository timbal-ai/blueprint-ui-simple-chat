/** A searchable field opens over its own trigger, also above a phone keyboard.
 * Choose the side before filtering: a short result set must not flip the field. */
export function fieldPlace(
  anchor: Pick<DOMRect, "left" | "top" | "bottom" | "width">,
  viewport: Pick<VisualViewport, "offsetTop" | "offsetLeft" | "width" | "height">,
  windowHeight: number,
  edge: number,
) {
  const x = viewport.offsetLeft + edge;
  const y = viewport.offsetTop + edge;
  const right = viewport.offsetLeft + viewport.width - edge;
  const bottom = viewport.offsetTop + viewport.height - edge;
  const width = Math.min(anchor.width, right - x);
  const left = Math.max(x, Math.min(anchor.left, right - width));
  const start = Math.max(y, anchor.top);
  const end = Math.min(bottom, anchor.bottom);
  const below = bottom - start;
  const above = end - y;
  return below < 406 && above > below
    ? { left, width, bottom: windowHeight - end, maxHeight: above, side: "top" as const }
    : { left, width, top: start, maxHeight: below, side: "bottom" as const };
}
