/**
 * A fill under the pointer stays inside the card it is on. A row that touches
 * a rounded card's corner has to round it too, or the card has to clip it;
 * otherwise a square of grey sticks out of the curve.
 *
 * `cornerSuspects` runs in the page and marks what reaches past a rounded
 * ground. `hoverCornerProblems(page)` points at each and reports the ones
 * that really paint there.
 */
export function cornerSuspects() {
  const radii = (style) => ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((side) => parseFloat(style[`border${side}Radius`]) || 0);
  const clear = (colour) => /^(transparent|rgba\(.*, 0\)|.*\/ 0\))$/.test(colour);
  const corners = (box, r) => {
    const fit = r.map((value) => Math.min(value, box.width / 2, box.height / 2));
    const [tl, tr, br, bl] = fit;
    return [
      { x: box.left, y: box.top, dx: 1, dy: 1, r: tl },
      { x: box.right, y: box.top, dx: -1, dy: 1, r: tr },
      { x: box.right, y: box.bottom, dx: -1, dy: -1, r: br },
      { x: box.left, y: box.bottom, dx: 1, dy: -1, r: bl },
    ];
  };
  document.querySelectorAll("[data-corner-suspect]").forEach((el) => el.removeAttribute("data-corner-suspect"));
  const found = [];
  for (const el of document.querySelectorAll('a[href], button, summary, label, tr, li, [role="option"], [role="row"], [role="menuitem"], [role="tab"]')) {
    const box = el.getBoundingClientRect();
    if (box.width < 8 || box.height < 8) continue;
    const own = corners(box, radii(getComputedStyle(el)));
    for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
      const style = getComputedStyle(up);
      const r = radii(style);
      const clips = style.overflowX !== "visible" || style.clipPath !== "none";
      const rounded = r.some((value) => value > 2);
      // `clip-path: inset(… round …)` cuts to the curve with no radius of its own (`Panel`).
      if (clips && (rounded || style.clipPath.includes("round"))) break;
      if (!rounded || (clear(style.backgroundColor) && style.boxShadow === "none")) continue;
      const out = corners(up.getBoundingClientRect(), r).some((outer, i) => {
        if (outer.r <= 2) return false;
        // The point of the inner curve nearest the outer corner, measured from the outer curve's centre.
        const inset = own[i].r * (1 - Math.SQRT1_2);
        const x = (own[i].x + own[i].dx * inset - outer.x) * outer.dx;
        const y = (own[i].y + own[i].dy * inset - outer.y) * outer.dy;
        if (x < -1 || y < -1 || x > outer.r || y > outer.r) return false;
        return Math.hypot(outer.r - x, outer.r - y) > outer.r + 0.75;
      });
      if (out) {
        el.setAttribute("data-corner-suspect", String(found.length));
        found.push(`${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40)}" in ${up.tagName.toLowerCase()}.${String(up.className).slice(0, 60)}`);
        break;
      }
    }
  }
  return found;
}

const paint = (el) => [el, ...(el.tagName === "TR" ? el.children : [])].flatMap((node) => [null, "::before", "::after"].map((pseudo) => {
  const style = getComputedStyle(node, pseudo);
  return pseudo && style.content === "none" ? "" : `${style.backgroundColor}${pseudo ? style.opacity : ""}`;
})).join("|");

export async function hoverCornerProblems(page, most = 12) {
  const names = await page.evaluate(cornerSuspects);
  const errors = [];
  for (let i = 0; i < Math.min(names.length, most); i++) {
    const target = page.locator(`[data-corner-suspect="${i}"]`);
    try {
      await page.mouse.move(0, 0);
      const before = await target.evaluate(paint, undefined, { timeout: 1000 });
      await target.hover({ timeout: 1000 });
      await page.waitForTimeout(250);
      if ((await target.evaluate(paint, undefined, { timeout: 1000 })) !== before) errors.push(`the hover sticks out of a rounded corner: ${names[i]}`);
    } catch {
      // Covered, moved or gone: nothing to point at.
    }
  }
  // Leave no hover or tooltip behind for the picture.
  if (names.length) await page.mouse.move(0, 0);
  return errors;
}
