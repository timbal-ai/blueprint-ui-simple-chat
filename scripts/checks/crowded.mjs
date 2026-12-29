/**
 * Runs in the page (`page.evaluate(crowded)`): what makes a screen hard to take in, measured on what is
 * painted (R1, R3, R7, R9). Each line is a problem with its number and its way out. `clean.mjs` counts the
 * excess around the work; this reads the work itself: the rows, the figures, the states, what is said twice.
 *
 * A builder with a browser runs it on every finished screen at 1280 and 375 and fixes what it says.
 */
export function crowded() {
  const main = document.querySelector("main") ?? document.body;
  const found = [];
  const seen = (element) => {
    if (element.closest("[data-slot=copilot-pill], [role=menu], [role=dialog], .sr-only, [aria-hidden=true]")) return false;
    const box = element.getBoundingClientRect();
    return box.width > 4 && box.height > 4 && getComputedStyle(element).visibility !== "hidden";
  };
  const wide = innerWidth >= 1024;
  /** What is seen on arrival, however tall the window was made for the picture. */
  const fold = Math.min(innerHeight, wide ? 860 : 812);
  const first = (element) => element.getBoundingClientRect().top < fold - 8;
  const words = (element) => (element.getAttribute("aria-label") ?? element.textContent ?? "").trim().replace(/\s+/g, " ");
  const all = (selector, root = main) => [...root.querySelectorAll(selector)].filter(seen);
  const short = (text) => (text.length > 36 ? `${text.slice(0, 35)}…` : text);
  const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0;

  // The rows of the tables: how tall, how full, what each one carries.
  const rows = all("tbody tr").filter((row) => row.querySelectorAll("td").length > 1);
  if (rows.length > 2) {
    const height = Math.round(median(rows.map((row) => row.getBoundingClientRect().height)));
    if (height > (wide ? 68 : 92)) found.push(`rows ${height} px tall: a row is a name, one line under it and a figure or a state; the rest is on the record`);
    const states = Math.max(...rows.flatMap((row) => [...row.querySelectorAll("td")].map((cell) => all('[data-badge="state"]', cell).length)));
    if (states > 1) found.push(`${states} states stacked in one cell: the one that decides what to do stays, another that matters is a column`);
    const acts = Math.max(...rows.map((row) => all("button", row).filter((button) => button.getAttribute("role") !== "checkbox" && words(button)).length));
    if (acts > 2) found.push(`${acts} buttons in a row: one act, the others in the record or in «…»`);
    const tight = rows.flatMap((row) => [...row.querySelectorAll("td")]).find((cell) => {
      const inner = cell.firstElementChild;
      if (!inner || !seen(inner)) return false;
      const box = cell.getBoundingClientRect();
      const part = inner.getBoundingClientRect();
      return part.height > 30 && (part.top - box.top < 4 || box.bottom - part.bottom < 4);
    });
    if (tight) found.push(`"${short(words(tight))}" touches the lines of its row: fewer things in the cell, not a taller one`);
  }

  // A figure broken on two lines cannot be compared with the one under it.
  const figure = /[\d][\d.,\s]*\s?(?:€|\$|£|%|EUR|USD|GBP|kg|km|h)(?![\p{L}])|(?:€|\$|£)\s?\d/u;
  const broken = all("td, dd, [data-slot=metric-value], .tabular-nums").filter((element) => {
    if (element.children.length && !element.matches("td")) return false;
    if (!figure.test(words(element))) return false;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!figure.test(node.data)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = new Set([...range.getClientRects()].map((box) => Math.round(box.top)));
      if (lines.size > 1) return true;
    }
    return false;
  });
  if (broken.length) found.push(`an amount broken on two lines ("${short(words(broken[0]))}"): a \`numeric\` column, and \`AmountCell\` for one amount of another`);
  const raw = all("td, dd, p, span").find((element) => !element.children.length && /(?:^|\s)\d+\.\d{2} (?:EUR|USD|GBP)\b/.test(words(element)));
  if (raw) found.push(`"${short(words(raw))}" is an amount as the server wrote it: \`money()\` (@/house/format)`);

  // When most states are the attention yellow nothing stands out.
  const badges = all('[data-badge="state"]');
  const loud = badges.filter((badge) => badge.dataset.emphasis === "filled");
  if (badges.length > 5 && loud.length > badges.length * 0.6) {
    const kinds = [...new Set(loud.map(words))];
    // One view of what waits is all yellow by right; four different words in the same yellow are not.
    if (kinds.length > 2) found.push(`${loud.length} of ${badges.length} states are yellow (${kinds.slice(0, 5).join(", ")}): yellow is for what someone must do now; under way is \`info\`, new or planned \`neutral\`, a priority plain words`);
  }

  // The same record in two places of one screen: two lists of the same thing.
  const homes = new Map();
  for (const link of all("a[href]")) {
    const path = new URL(link.href, location.href).pathname;
    if (path.split("/").filter(Boolean).length < 2) continue;
    const home = link.closest("table, ul, ol, section, article, [role=list]") ?? main;
    if (!homes.has(path)) homes.set(path, new Set());
    homes.get(path).add(home);
  }
  const twice = [...homes].filter(([, places]) => places.size > 1 && [...places].every((place) => ![...places].some((other) => other !== place && other.contains(place))));
  if (twice.length > 1) found.push(`${twice.length} records are in two places at once (${twice.slice(0, 2).map(([path]) => path).join(", ")}): one list, one place`);

  // On a start a list is a glance: what does not fit in it has its own page.
  const MOST = 6;
  const glance = main.querySelector('[data-slot="start-page"]');
  for (const list of glance ? all('[data-slot="grouped-list"], ul, ol, tbody', glance).filter((list) => !list.closest(".timeline, .start-picture, .start-day")) : []) {
    const rows = [...list.querySelectorAll(list.matches("tbody") ? ":scope > tr" : list.matches("ul, ol") ? ":scope > li" : "a, button:not([aria-expanded])")].filter((row) => seen(row) && row.offsetWidth > list.offsetWidth * 0.8);
    if (rows.length > MOST) found.push(`a list of ${rows.length} rows on the start: ${MOST} at most, the rest behind its title`);
  }

  // How much there is to read before the work, in the first viewport.
  const loose = [...main.querySelectorAll("*")].filter((element) => seen(element) && first(element) && !element.closest("table, [role=table], [role=grid], [data-board-column], [data-slot=message], svg, time") && [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim()));
  const count = loose.reduce((sum, element) => sum + [...element.childNodes].filter((node) => node.nodeType === 3).map((node) => node.data).join(" ").split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length, 0);
  if (count > (wide ? 230 : 130)) found.push(`${count} words outside a table in the first screen: which ten decide what to do? The rest waits on its own page`);

  // On a phone, the controls leave the work in sight.
  // A record being read or edited is the work itself: its fields are not controls over it.
  if (!wide && !main.querySelector("[data-slot=record-page]")) {
    // A chart's drawing is hidden from a screen reader, which hears its figures, and is the first thing the eye finds.
    const drawn = [...main.querySelectorAll("svg, canvas")].filter((element) => element.getBoundingClientRect().height > 90 && element.getBoundingClientRect().width > 120 && getComputedStyle(element).visibility !== "hidden" && !element.closest("[data-slot=copilot-pill], [role=menu], [role=dialog]"));
    // Its title and its figure are part of it, so it starts where its card does.
    const cards = drawn.map((element) => {
      const card = element.closest('section, article, figure, [class*="rounded-(--r-card)"]');
      return card && element.getBoundingClientRect().top - card.getBoundingClientRect().top < 200 ? card : element;
    });
    const work = [...all("tbody tr, li, [data-board-column], article").filter((element) => element.getBoundingClientRect().height > 28), ...cards];
    const top = work.length ? Math.min(...work.map((element) => element.getBoundingClientRect().top)) : 0;
    if (top > fold * 0.5 && all("button, input, select, [role=combobox]").filter((element) => element.getBoundingClientRect().top < top).length > 5) {
      found.push(`the work starts ${Math.round((top / fold) * 100)}% down the phone, under its controls: one bar, or a fold`);
    }
  }
  return found;
}
