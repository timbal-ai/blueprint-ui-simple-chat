/**
 * Runs in the page (`page.evaluate(cluttered)`): the excess that can be counted in the first
 * viewport. Acts that repeat with the rows count once. Less is more: the answer to a line here is
 * to take something out. Silence is not praise: whether one thing leads, and a newcomer knows in
 * three seconds what to do, only an eye can tell.
 */
export function cluttered() {
  const main = document.querySelector("main") ?? document.body;
  const seen = (element) => {
    if (element.closest("[data-slot=copilot-pill], [role=menu], [role=dialog], .sr-only, [aria-hidden=true]")) return false;
    const box = element.getBoundingClientRect();
    return box.width > 4 && box.height > 4 && box.top < innerHeight - 8 && box.bottom > 8 && getComputedStyle(element).visibility !== "hidden";
  };
  const repeats = "li, tr, [role=row], [data-board-column], [role=listitem]";
  const words = (element) => (element.getAttribute("aria-label") ?? element.textContent ?? "").trim().replace(/\s+/g, " ");
  const page = [...document.querySelectorAll("main, [data-slot=shell-header]")];
  const all = (selector) => page.flatMap((root) => [...root.querySelectorAll(selector)]).filter(seen);
  const found = [];

  const primary = [...new Set(all("[data-action-face=primary]").filter((element) => getComputedStyle(element).backgroundImage !== "none").map(words))];
  if (primary.length > 1) found.push(`${primary.length} primary acts (${primary.slice(0, 4).join(", ")}): one leads, the rest are quiet`);

  const kinds = new Map();
  for (const element of all("button, a[href]")) {
    if (element.closest(repeats) || element.closest("[role=radiogroup], [role=tablist], table")) continue;
    const kind = `${element.className}|${element.parentElement.className}`;
    kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  }
  const acts = [...kinds.values()].reduce((sum, count) => sum + (count > 2 ? 1 : count), 0);
  if (acts > 12) found.push(`${acts} things to press before the rows: keep what most people use, put the rest in «…» or on its page`);

  const texts = [...main.querySelectorAll("*")].filter((element) => seen(element) && [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim()));
  const sizes = [...new Set(texts.map((element) => Math.round(parseFloat(getComputedStyle(element).fontSize))))].sort((a, b) => a - b);
  // A start has one more by design: the sentence under its greeting.
  if (sizes.length > (main.querySelector('[data-slot="start-page"]') ? 7 : 6)) found.push(`${sizes.length} sizes of type (${sizes.join(", ")} px): three or four say it`);

  const long = texts.filter((element) => !element.closest("li, tr, textarea, [data-slot=message], blockquote") && /secondary|tertiary/.test(String(element.className)) && element.textContent.trim().length > 110);
  if (long.length) found.push(`a paragraph of explanation ("${long[0].textContent.trim().slice(0, 48)}…"): cut it, or an InfoTip`);

  const shouted = texts.filter((element) => {
    const style = getComputedStyle(element);
    return style.textTransform === "uppercase" && parseFloat(style.fontSize) <= 13 && element.textContent.replace(/[^\p{L}]/gu, "").length > 4;
  });
  if (shouted.length) found.push(`a small label in capitals ("${words(shouted[0]).slice(0, 24)}"): a title says it, or nothing does`);

  // What a row, a fact list or a control says is content; what floats beside it, small and grey, is noise.
  const print = texts.filter((element) => parseFloat(getComputedStyle(element).fontSize) <= 12 && /secondary|tertiary/.test(String(element.className)) && !element.closest("li, tr, dl, table, button, a, time, [role=row], [data-board-column]"));
  if (print.length > 9) found.push(`${print.length} loose lines of small print ("${words(print[0]).slice(0, 24)}", "${words(print[1]).slice(0, 24)}"…): most can wait behind a press or go`);

  const heads = texts.filter((element) => /^H[1-4]$/.test(element.tagName)).map((element) => words(element).toLowerCase());
  const bar = document.querySelector("[data-slot=shell-title]");
  const title = bar && seen(bar) && Number(getComputedStyle(bar).opacity) > 0.1 ? words(bar).toLowerCase() : undefined;
  const twice = [...new Set([title, ...heads].filter((text, index, list) => text && text.length > 3 && list.indexOf(text) !== index))];
  if (twice.length) found.push(`said twice: ${twice.slice(0, 3).map((text) => `"${text}"`).join(", ")}`);

  const surface = (element) => {
    const style = getComputedStyle(element);
    return style.boxShadow !== "none" && !/^(rgba\(0, 0, 0, 0\)[^,]*,?\s*)+$/.test(style.boxShadow) && element.getBoundingClientRect().height > 64 && element.getBoundingClientRect().width > 160;
  };
  const cards = [...main.querySelectorAll("section, article, div, ul")].filter((element) => seen(element) && surface(element));
  const nested = cards.filter((card) => cards.some((other) => other !== card && other.contains(card)));
  if (nested.length) found.push(`${nested.length} card${nested.length > 1 ? "s" : ""} inside a card ("${words(nested[0]).slice(0, 32)}")`);
  return found;
}
