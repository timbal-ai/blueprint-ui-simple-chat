/** Runs in the page. Measure the actual capsule or round button, not its
 * full-width wrapper. A list embedded in other scrolling content can stop
 * at its own foot; a screen list always shares the sheet's floating row. */
export function floatLineProblems() {
  const errors = [];
  const sheet = document.querySelector('[data-slot="page-sheet"]');
  // The blank page of an empty project has nothing around it, on purpose.
  if (!sheet || sheet.querySelector('[data-slot="blank-page"]')) return errors;
  const inset = CSSNumericValue.parse(getComputedStyle(sheet).getPropertyValue("--sheet-float-end")).to("px").value;
  const line = sheet.getBoundingClientRect().bottom - inset;
  const entry = sheet.querySelector('[data-slot="copilot-pill"][data-shown]');
  const pill = entry && [...entry.querySelectorAll('[data-slot="copilot-capsule"], button.round-action')]
    .find((control) => control.getClientRects().length)?.getBoundingClientRect();
  if (entry && !pill) errors.push("the copilot has no visible entry control");
  if (pill && Math.abs(pill.bottom - line) > 1) errors.push(`the copilot's pill stands ${line - pill.bottom}px off the float line`);
  for (const pager of sheet.querySelectorAll(".table-pager-slot > .table-pager")) {
    const box = pager.getBoundingClientRect();
    if (!box.width) continue;
    const list = pager.closest("[data-table-ground]");
    const embedded = list.closest("[data-page-scroll]") && !list.closest("[data-page-scroll] > * > :is([data-table-ground], :only-child)");
    const offset = embedded ? Math.min(0, list.getBoundingClientRect().bottom - line) : 0;
    // The pager and the pill stand on one foot, whatever each one's height.
    const delta = box.bottom - (line + offset);
    if (Math.abs(delta) > 1) errors.push(`the pager's foot is ${delta}px off the float line`);
    if (pill && box.right > pill.left && box.bottom > pill.top && box.top < pill.bottom) errors.push("the pager overlaps the copilot");
  }
  return errors;
}
