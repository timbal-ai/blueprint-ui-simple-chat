/**
 * Runs in the page (`page.evaluate(hollowCards)`): a card whose content ends well above its foot (R8).
 *
 * A row gives its cards one height, the tallest one's. A chart beside a long list, or three lines beside a tall
 * picture, then leaves a card that is mostly paper: the pair does not belong in a row. One goes under the other, each as
 * wide as the page, or the short one takes what the long one lacks.
 */
export function hollowCards() {
  const MOST = 140;
  const found = [];
  const seen = (element) => {
    const box = element.getBoundingClientRect();
    return box.width > 2 && box.height > 2 && getComputedStyle(element).visibility !== "hidden";
  };
  const inks = (card) => {
    const words = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let foot = 0;
    for (let node = words.nextNode(); node; node = words.nextNode()) {
      if (!node.textContent.trim() || node.parentElement.closest(".sr-only")) continue;
      range.selectNodeContents(node);
      foot = Math.max(foot, range.getBoundingClientRect().bottom);
    }
    // A picture, a control and a bar are content with no words of their own.
    for (const part of card.querySelectorAll("svg, canvas, img, button, a[href], input, textarea, [role=slider], [role=progressbar]")) if (seen(part)) foot = Math.max(foot, part.getBoundingClientRect().bottom);
    return foot;
  };
  const faced = (element) => {
    const style = getComputedStyle(element);
    return parseFloat(style.borderTopLeftRadius) > 2 && (style.boxShadow !== "none" || !/, 0\)$|transparent/.test(style.backgroundColor));
  };
  for (const cell of document.querySelectorAll('main [class*="col-span-"], main .start-words, main .start-picture')) {
    const card = [...cell.children].at(-1);
    if (!card || !seen(card) || !faced(card)) continue;
    // A list with its record open beside it: it holds two rows today and nine tomorrow.
    if (card.querySelector("ul, ol, [role=list], [role=listbox], [data-slot=grouped-list], details") && !card.querySelector("svg[role=img], svg[viewBox] path[d*=C], canvas, table")) continue;
    const box = card.getBoundingClientRect();
    const foot = inks(card);
    const empty = Math.round(box.bottom - foot);
    if (!foot || empty <= MOST || empty < box.height * 0.22) continue;
    const name = (card.getAttribute("aria-label") || card.querySelector("h2, h3, p")?.textContent || "").trim().slice(0, 40);
    found.push(`"${name}" is ${empty} px of empty card at its foot, stretched to the one beside it: put one under the other at the page's width, or beside it what it lacks (R8)`);
  }
  return found;
}
