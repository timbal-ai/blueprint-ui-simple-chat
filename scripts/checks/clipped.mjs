/**
 * Runs in the page (`page.evaluate(clippedProblems)`): a raised control whose top edge or shadow is
 * cut by the frame it scrolls or sits in, or whose side edge is: a field flush with a scroller loses its left line. It happens to the first row of a page or a card, when the
 * frame starts exactly where the control does. Each frame owes that row a few pixels of air
 * (`--page-air` in a page, `.panel-body` in a card).
 */
export function clippedProblems() {
  const main = document.querySelector("dialog[open], [role=dialog][aria-modal=true]") ?? document.querySelector("main") ?? document.body;
  /** How far the shadows of an element reach over its top edge. Faint and inset ones do not count. */
  const reach = (shadow) => {
    let top = 0;
    for (const layer of shadow === "none" ? [] : shadow.split(/,(?![^(]*\))/)) {
      const alpha = layer.match(/rgba\([^)]*,\s*([\d.]+)\)/);
      const [, y, blur, spread] = layer.replace(/[a-z]+\([^)]*\)/g, "").match(/-?[\d.]+px/g)?.map(parseFloat) ?? [];
      if (layer.includes("inset") || spread === undefined || (alpha && Number(alpha[1]) < 0.03)) continue;
      top = Math.max(top, blur / 2 + spread - y);
    }
    return top;
  };
  const found = [];
  for (const element of main.querySelectorAll("*")) {
    if (element.closest("svg, [aria-hidden=true], [data-slot=copilot-pill]")) continue;
    const box = element.getBoundingClientRect();
    if (box.width < 16 || box.height < 14) continue;
    const need = Math.min(reach(getComputedStyle(element).boxShadow), 4);
    if (need <= 0.4) continue;
    for (let frame = element.parentElement; frame && frame !== document.documentElement; frame = frame.parentElement) {
      const style = getComputedStyle(frame);
      const side = box.left - (frame.getBoundingClientRect().left + parseFloat(style.borderLeftWidth) - frame.scrollLeft);
      if (style.overflowX !== "visible" && side > -1.5 && side < 0.6 && /rgba?\([^)]*\) 0px 0px 0px 1px|0px 0px 0px 1px/.test(getComputedStyle(element).boxShadow) && element.matches("input, button, [role=combobox], .form-field, .choice-trigger")) {
        found.push(`"${(element.getAttribute("aria-label") || element.querySelector("input")?.value || element.textContent || element.tagName).trim().slice(0, 32)}" has its left edge cut by the frame that scrolls it: give the frame room at the sides`);
      }
      if (style.overflowY === "visible") continue;
      const room = box.top - (frame.getBoundingClientRect().top + parseFloat(style.borderTopWidth) - frame.scrollTop);
      if (room > -1.5 && room + 0.4 < need) {
        const name = (element.getAttribute("aria-label") || element.querySelector("input")?.placeholder || element.textContent || element.tagName).trim().replace(/\s+/g, " ").slice(0, 32);
        found.push(`"${name}" has its top edge cut: ${room.toFixed(1)}px of room, it needs ${need.toFixed(1)}`);
      }
      break;
    }
  }
  return [...new Set(found)].slice(0, 8);
}
