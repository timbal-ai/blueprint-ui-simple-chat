/**
 * Runs in the page (`page.evaluate(seamProblems)`): the edges between cards, read down the page (R8).
 *
 * Two rows of the same number of cards, one right under the other, share their edges: five and seven over seven and
 * five is a zigzag the eye trips on, and so is one gap of 16 px over another of 32. A row with another number of cards,
 * or after a heading, starts a grid of its own. Two cards side by side that end almost level are meant to end level.
 */
export function seamProblems() {
  const NEAR = 28;
  const main = document.querySelector("main") ?? document.body;
  const clear = /, 0\)$|transparent/;
  const faced = (element) => {
    const style = getComputedStyle(element);
    return parseFloat(style.borderTopLeftRadius) > 2 && !clear.test(style.backgroundColor) && style.boxShadow !== "none";
  };
  const found = [];
  const cards = [];
  for (const element of main.querySelectorAll("section, article, aside, div, form")) {
    if (cards.some((card) => card.element.contains(element)) || element.closest("[role=menu], [role=dialog], [data-slot=copilot-pill], [aria-hidden=true]")) continue;
    const box = element.getBoundingClientRect();
    if (box.width >= 200 && box.height >= 96 && faced(element)) cards.push({ element, box });
  }
  const name = ({ element }) => `"${(element.getAttribute("aria-label") ?? element.querySelector("h1, h2, h3, h4, p")?.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 32)}"`;
  // A band is what stands side by side: each card overlaps another of it from top to bottom.
  const bands = [];
  for (const card of cards.sort((a, b) => a.box.top - b.box.top)) {
    const band = bands.find((one) => one.some(({ box }) => Math.min(box.bottom, card.box.bottom) - Math.max(box.top, card.box.top) > 40));
    if (band) band.push(card);
    else bands.push([card]);
  }
  const rows = bands.map((band) => band.toSorted((a, b) => a.box.left - b.box.left))
    // Cards one over the other in a column are not a row: their edges are the column's.
    .filter((row) => row.length > 1 && row.every((card, index) => !index || card.box.left >= row[index - 1].box.right))
    .map((row) => ({ row, top: Math.min(...row.map(({ box }) => box.top)), bottom: Math.max(...row.map(({ box }) => box.bottom)) }));
  for (const [index, { row, bottom }] of rows.entries()) {
    for (const [at, card] of row.slice(1).entries()) {
      const foot = Math.abs(card.box.bottom - row[at].box.bottom);
      if (foot >= 2 && foot <= 32) found.push(`${name(row[at])} and ${name(card)} stand side by side and end ${Math.round(foot)}px apart (R8)`);
    }
    const next = rows[index + 1];
    if (!next || next.top - bottom > NEAR || next.top < bottom || next.row.length !== row.length) continue;
    const ends = (cards) => [cards[0].box.left, cards.at(-1).box.right];
    if (ends(row).some((end, side) => Math.abs(end - ends(next.row)[side]) > 2)) continue;
    for (let at = 1; at < row.length; at++) {
      const [over, under] = [row, next.row].map((cards) => ({ from: cards[at - 1].box.right, to: cards[at].box.left }));
      const [gap, below] = [over.to - over.from, under.to - under.from];
      const slip = Math.round((under.from + under.to - over.from - over.to) / 2);
      if (Math.abs(slip) > Math.abs(gap - below) / 2 + 2) found.push(`${name(row[at - 1])} and ${name(row[at])} meet ${Math.abs(slip)}px away from where the two cards under them do: give both rows the same spans (R8)`);
      else if (Math.abs(gap - below) > 2) found.push(`the gap between ${name(row[at - 1])} and ${name(row[at])} is ${Math.round(gap)}px and the one under it ${Math.round(below)}px (R8)`);
    }
  }
  return found;
}

/**
 * Runs in the page on a wide window: a row whose name is at one end and its figure at the other, with a hand's width of
 * nothing between. The page is wider than what it holds (`PageBody width`, registry/screens.md §1).
 */
export function stretchedRows() {
  const MOST = 720;
  const main = document.querySelector("main") ?? document.body;
  const range = document.createRange();
  const found = new Map();
  for (const row of main.querySelectorAll("li, tr, dl > div")) {
    if (row.closest("[role=menu], [role=dialog], [data-slot=copilot-pill], [aria-hidden=true], nav")) continue;
    const frame = row.getBoundingClientRect();
    if (frame.width < MOST || frame.height > 120 || !frame.height) continue;
    const inks = [];
    const words = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    for (let node = words.nextNode(); node; node = words.nextNode()) {
      if (!node.textContent.trim() || node.parentElement.closest(".sr-only")) continue;
      range.selectNodeContents(node);
      inks.push(range.getBoundingClientRect());
    }
    for (const part of row.querySelectorAll("svg, canvas, img, input, button, [role=progressbar], [role=img]")) inks.push(part.getBoundingClientRect());
    const shown = inks.filter((box) => box.width > 2).sort((a, b) => a.left - b.left);
    let end = shown[0]?.right ?? 0;
    let widest = 0;
    for (const box of shown) {
      widest = Math.max(widest, box.left - end);
      end = Math.max(end, box.right);
    }
    if (widest <= MOST) continue;
    const list = row.closest("section, table, ul, dl") ?? row;
    const name = (list.getAttribute("aria-label") || list.querySelector("h2, h3")?.textContent || row.textContent).trim().replace(/\s+/g, " ").slice(0, 32);
    if (!found.has(name)) found.set(name, Math.round(widest));
  }
  return [...found].slice(0, 4).map(([name, gap]) => `"${name}" leaves ${gap}px of nothing between a name and its figure: a narrower page, or a column beside it (R8)`);
}
