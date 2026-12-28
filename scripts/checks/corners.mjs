/**
 * Runs in the page (`page.evaluate(mixedCorners)`): the product has one cut (`look.corners`, R9), and every control wears it.
 * With `medium` or `tight`, a capsule among square controls is one the product's cut did not reach: a class of the page's own.
 */
export function mixedCorners() {
  const cut = document.documentElement.dataset.corners;
  if (cut !== "medium" && cut !== "tight") return [];
  const found = new Set();
  // Round by nature: a switch, a face, a dot to pick, a colour.
  const round = '[role="switch"], [role="checkbox"], [role="slider"], [role="radio"]:not([data-slot] *), [data-slot="avatar"], [type="checkbox"], [type="radio"], [type="range"], .choice-swatch';
  for (const element of document.querySelectorAll('main :is(button, a[href], input, textarea, [data-slot="segmented-control"], [data-slot="segment-pill"], .pill), header :is(button, .pill)')) {
    if (element.matches(round)) continue;
    const box = element.getBoundingClientRect();
    if (box.width < 24 || box.height < 22 || box.height > 64) continue;
    const style = getComputedStyle(element);
    if (style.visibility === "hidden" || (/, 0\)$|transparent/.test(style.backgroundColor) && style.boxShadow === "none" && style.backgroundImage === "none")) continue;
    if (parseFloat(style.borderTopLeftRadius) >= Math.min(box.height, box.width) / 2 - 1) found.add((element.getAttribute("aria-label") || element.textContent || element.dataset.slot || element.tagName).trim().slice(0, 32));
  }
  return [...found].slice(0, 4).map((name) => `"${name}" is a capsule in a product of ${cut} corners: use the kit's control, or \`rounded-(--control-radius)\` (R9)`);
}
