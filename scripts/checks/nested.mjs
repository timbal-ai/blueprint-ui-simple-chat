/**
 * Runs in the page (`page.evaluate(nestedCards)`): a card inside a card (R8), anywhere on the screen.
 *
 * The inner one starts further in and ends sooner than everything it should line up with. A thing you press, a field and
 * what floats over the page keep their own face: only a region with its own paper, corner and shadow is a card.
 */
export function nestedCards() {
  const main = document.querySelector("main") ?? document.body;
  const card = (element) => {
    const box = element.getBoundingClientRect();
    if (box.width < 240 || box.height < 96) return false;
    const style = getComputedStyle(element);
    if (style.visibility === "hidden" || /fixed|absolute/.test(style.position) || parseFloat(style.borderTopLeftRadius) < 4) return false;
    return style.boxShadow !== "none" && !/^(rgba\(0, 0, 0, 0\)[^,]*,?\s*)+$/.test(style.boxShadow) && !/, 0\)$|transparent/.test(style.backgroundColor);
  };
  const cards = [...main.querySelectorAll("section, article, div, ul, form")].filter((element) => !element.closest("button, a, label, [role=dialog], [role=menu], [role=row], li") && !element.querySelector(":scope > textarea, :scope > input") && card(element));
  const inner = cards.filter((element) => cards.some((other) => other !== element && other.contains(element)));
  return inner.slice(0, 3).map((element) => {
    const name = (element.getAttribute("aria-label") || element.querySelector("h2, h3, p")?.textContent || "").trim().slice(0, 40);
    return `"${name}" is a card inside a card: it lines up with nothing. Leave one of the two (R8)`;
  });
}
