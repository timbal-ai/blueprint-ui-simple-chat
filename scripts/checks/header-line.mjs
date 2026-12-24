/** Runs in the page. The header is one line at every width: its controls and
 * its title share one axis, none runs past the bar, and the title keeps some
 * room. A strip of compact figures shares that axis, or is whole under the title. */
export function headerLineProblems() {
  const errors = [];
  const bar = document.querySelector('[data-slot="shell-bar"]');
  const header = bar?.closest('[data-slot="shell-header"]');
  if (!header || !bar.getClientRects().length) return errors;
  const frame = header.getBoundingClientRect();
  if (!bar.querySelector("[data-metric-size]") && frame.height > 60) errors.push(`the header is ${Math.round(frame.height)}px tall: it is one line`);
  const title = bar.querySelector('[data-slot="shell-title"]');
  const shown = [...header.querySelectorAll("button, a"), title].filter((el) => el?.getClientRects().length && !el.closest('[data-slot="shell-status"]'));
  const axis = shown[0] && shown[0].getBoundingClientRect().top + shown[0].getBoundingClientRect().height / 2;
  for (const el of shown) {
    const box = el.getBoundingClientRect();
    const name = el.getAttribute("aria-label") || el.textContent.trim();
    if (Math.abs(box.top + box.height / 2 - axis) > 3) errors.push(`"${name}" is off the header's line`);
    if (box.left < frame.left - 1 || box.right > frame.right + 1) errors.push(`"${name}" runs past the header`);
  }
  const strip = bar.querySelector("[data-metric-size]")?.getBoundingClientRect();
  if (strip && title?.getClientRects().length && strip.top < title.getBoundingClientRect().bottom && Math.abs(strip.top + strip.height / 2 - axis) > 3) errors.push("the figures are off the header's line");
  const text = title?.getClientRects().length ? title.querySelector("span") : null;
  if (text && text.scrollWidth > text.clientWidth + 1 && text.clientWidth < 56) errors.push(`the title has ${text.clientWidth}px left: fold an act (HeaderActions)`);
  return errors;
}
