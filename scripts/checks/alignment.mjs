/**
 * Runs in the page (`page.evaluate(alignmentProblems)`): the edges a person reads as "almost
 * aligned". Two regions side by side whose tops differ by a few pixels, or two stacked ones
 * whose left edges do, look like a mistake; a clear step (a deliberate inset, another row) does not.
 * The same goes for the lines of text that start a row: 2 to 6 px apart is a slip, not an indent.
 * And words that touch the edge of their own region have lost its inset.
 * Controls that share a row (a search and its filters) share a height, a corner and a kind of edge.
 * A form has one label: its size, weight and colour are the same over every field, and fields in a row start level.
 * A surface close inside another follows its curve: the outer corner is the inner one plus the gap.
 */
export function alignmentProblems() {
  const main = document.querySelector("main") ?? document.body;
  const clear = "rgba(0, 0, 0, 0)";
  const visible = (shadow) => shadow !== "none" && !/^(?:rgba\(0, 0, 0, 0\)[^,]*(?:, )?)+$/.test(shadow);
  const view = { bottom: window.innerHeight, right: window.innerWidth };
  // A surface is what the eye takes for a region: it has an edge, a ground or a shadow of its own.
  const surfaces = [...main.querySelectorAll("section, article, aside, ul, ol, dl, div, form, header")].filter((element) => {
    if (element.closest("svg, [role=menu], [role=dialog], [data-slot=copilot-pill], [aria-hidden=true]")) return false;
    const box = element.getBoundingClientRect();
    if (box.width < 160 || box.height < 56 || box.top > view.bottom || box.bottom < 0 || box.left > view.right) return false;
    const style = getComputedStyle(element);
    const ground = style.backgroundColor !== clear && style.backgroundColor !== getComputedStyle(element.parentElement).backgroundColor;
    return ground || !/^none$|^(?:rgba\(0, 0, 0, 0\)[^,]*(?:, )?)+$/.test(style.boxShadow) || parseFloat(style.borderTopWidth) > 0 && parseFloat(style.borderLeftWidth) > 0;
  });
  const outer = surfaces.filter((element) => !surfaces.some((other) => other !== element && other.contains(element) && other.getBoundingClientRect().height < view.bottom * 0.9));
  const boxes = outer.map((element) => ({ element, box: element.getBoundingClientRect() }));
  const name = ({ element }) => {
    const words = (element.getAttribute("aria-label") ?? element.querySelector("h1, h2, h3, h4")?.textContent ?? element.textContent ?? "").trim().replace(/\s+/g, " ");
    return `"${words.slice(0, 32)}"`;
  };
  const found = [];
  for (const [index, a] of boxes.entries()) {
    for (const b of boxes.slice(index + 1)) {
      const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
      const down = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
      if (across <= 0 && down > Math.min(a.box.height, b.box.height) * 0.6) {
        const gap = Math.abs(a.box.top - b.box.top);
        if (gap >= 2 && gap <= 32) found.push(`${name(a)} and ${name(b)} stand side by side with tops ${Math.round(gap)}px apart`);
      } else if (down <= 0 && down > -64 && across > Math.min(a.box.width, b.box.width) * 0.6) {
        const gap = Math.abs(a.box.left - b.box.left);
        if (gap >= 2 && gap <= 16) found.push(`${name(a)} and ${name(b)} stand one over the other with left edges ${Math.round(gap)}px apart`);
      }
    }
  }

  // Where each row of words starts: the first ink on its line, not what follows an avatar or a glyph.
  const ink = [...main.querySelectorAll("*")].filter((element) => {
    if (element.closest("svg, [role=menu], [role=dialog], [data-slot=copilot-pill], .sr-only, [aria-hidden=true], button, [role=radio], [role=tab], td, th, pre")) return false;
    // A label starts at its own ground, not at the word inside it.
    const style = getComputedStyle(element);
    if (style.backgroundColor !== clear && parseFloat(style.borderTopLeftRadius) > 0 && element.getBoundingClientRect().height < 32) return false;
    return [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim());
  }).map((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const box = range.getClientRects()[0];
    return box && { element, text: element.textContent.trim().replace(/\s+/g, " ").slice(0, 28), left: box.left, top: box.top, bottom: box.bottom, right: box.right, align: getComputedStyle(element).textAlign };
  }).filter((line) => line && line.right - line.left > 12 && line.top < view.bottom && line.bottom > 0 && !/center|right|end/.test(line.align));
  const media = [...main.querySelectorAll("svg, img, button, [role=img]")].map((element) => element.getBoundingClientRect()).filter((box) => box.width);
  const starts = ink.filter((line) => !ink.some((other) => other !== line && other.left < line.left - 1 && other.right > line.left - 48 && other.top < line.bottom - 4 && other.bottom > line.top + 4)
    && !media.some((box) => box.right <= line.left && box.right > line.left - 24 && box.top < line.bottom && box.bottom > line.top));
  for (const [index, a] of starts.entries()) {
    for (const b of starts.slice(index + 1)) {
      const gap = Math.abs(a.left - b.left);
      const apart = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);
      // Figures and dates that meet on their right edge are aligned there.
      if (Math.abs(a.right - b.right) < 1.5) continue;
      if (gap >= 3 && gap <= 6 && apart >= 0 && apart < 96) found.push(`"${a.text}" and "${b.text}" start ${Math.round(gap)}px apart`);
    }
  }
  for (const { element, text, left } of starts) {
    for (let region = element.parentElement; region && region !== main; region = region.parentElement) {
      const box = region.getBoundingClientRect();
      const style = getComputedStyle(region);
      const edge = parseFloat(style.borderLeftWidth) > 0 || style.boxShadow !== "none" && style.boxShadow.includes("px") && style.backgroundColor !== clear;
      if (box.width < 160 || box.height < 56 || !edge) continue;
      if (left - box.left < 6 && left - box.left > -1) found.push(`"${text}" touches the left edge of its region`);
      break;
    }
  }
  const faces = [...main.querySelectorAll("input:not([type=checkbox], [type=radio], [type=range]), [role=combobox], button[aria-haspopup=listbox]")].flatMap((element) => {
    for (let face = element, step = 0; face && step < 4; face = face.parentElement, step++) {
      const style = getComputedStyle(face);
      if (style.boxShadow === "none" && style.backgroundColor === clear && !(parseFloat(style.borderTopWidth) > 0)) continue;
      const box = face.getBoundingClientRect();
      const text = (element.placeholder || element.getAttribute("aria-label") || element.textContent || "").trim().slice(0, 28);
      const edge = visible(style.boxShadow) ? "raised" : parseFloat(style.borderTopWidth) > 0 ? "line" : "fill";
      return box.height > 20 && box.height < 60 && box.top < view.bottom ? [{ box, text, edge, corner: Math.min(parseFloat(style.borderTopLeftRadius) || 0, box.height / 2) }] : [];
    }
    return [];
  });
  for (const [index, a] of faces.entries()) {
    for (const b of faces.slice(index + 1)) {
      const row = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top) > a.box.height / 2;
      const apart = Math.max(a.box.left, b.box.left) - Math.min(a.box.right, b.box.right);
      if (row && apart >= 0 && apart < 24 && (Math.abs(a.box.height - b.box.height) > 1 || Math.abs(a.corner - b.corner) > 3)) found.push(`"${a.text}" and "${b.text}" share a row with different heights or corners`);
      else if (row && apart >= 0 && apart < 24 && a.edge !== b.edge) found.push(`"${a.text}" and "${b.text}" share a row, one ${a.edge} and one ${b.edge}: neighbours wear one face`);
    }
  }
  const labels = [...document.querySelectorAll("main label, dialog label, [role=dialog] label, .field-label")].filter((element) => {
    const box = element.getBoundingClientRect();
    return box.width > 8 && box.height > 8 && !element.querySelector("input, button") && !document.getElementById(element.htmlFor || "-")?.matches("[role=switch], [role=checkbox], [type=checkbox], [type=radio]") && !element.closest(".sr-only, [data-slot=copilot-pill], table, .amount-control, [role=menu]") && !element.closest("[data-slot=page-title]");
  });
  for (const form of new Set(labels.map((element) => element.closest("form, dialog, [role=dialog], section") ?? main))) {
    const own = labels.filter((element) => (element.closest("form, dialog, [role=dialog], section") ?? main) === form && !/^H/.test(element.tagName) && !(element.htmlFor && parseFloat(getComputedStyle(document.getElementById(element.htmlFor) ?? element).fontSize) > 20));
    const faces = Map.groupBy(own, (element) => { const style = getComputedStyle(element); return `${style.fontSize} ${style.fontWeight} ${style.color}`; });
    if (faces.size > 1) found.push(`labels in ${faces.size} faces in one form (${[...faces.values()].map(([first]) => `"${first.textContent.trim().slice(0, 18)}"`).join(", ")}): every field has the same label`);
  }
  for (const [index, a] of faces.entries()) {
    for (const b of faces.slice(index + 1)) {
      const level = Math.abs(a.box.top - b.box.top);
      const beside = Math.max(a.box.left, b.box.left) - Math.min(a.box.right, b.box.right);
      if (beside >= 0 && beside < 24 && level > 1 && level < 20) found.push(`"${a.text}" and "${b.text}" are side by side ${Math.round(level)}px apart: \`FieldRow\` keeps the boxes level`);
    }
  }
  const curved = [...main.querySelectorAll("section, article, aside, div, a, button, ul, form")].filter((element) => {
    if (element.closest("svg, [role=menu], [role=dialog], [data-slot=copilot-pill], [aria-hidden=true]")) return false;
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const corner = parseFloat(style.borderTopLeftRadius) || 0;
    return corner > 0 && corner < box.height / 2 - 1 && box.width > 60 && box.height > 40 && box.top < view.bottom && box.bottom > 0
      && (style.backgroundColor !== clear || parseFloat(style.borderTopWidth) > 0 || visible(style.boxShadow));
  });
  for (const inner of curved) {
    const outer = curved.filter((element) => element !== inner && element.contains(inner)).at(-1);
    if (!outer) continue;
    const [a, b] = [outer.getBoundingClientRect(), inner.getBoundingClientRect()];
    const [wide, tight] = [outer, inner].map((element) => parseFloat(getComputedStyle(element).borderTopLeftRadius));
    const across = [b.left - a.left, a.right - b.right];
    const down = [b.top - a.top, a.bottom - b.bottom];
    // Only a corner that sits in a corner: the same small gap both ways.
    const gap = across.flatMap((x) => down.filter((y) => x >= 2 && x <= 12 && Math.abs(x - y) <= 2).map(() => x))[0];
    if (gap && Math.abs(wide - tight - gap) > 3) found.push(`"${(inner.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 28)}" sits ${Math.round(gap)}px inside a ${wide}px corner with one of ${tight}px: ${Math.round(wide - gap)}px inside, or ${Math.round(tight + gap)}px outside, runs parallel`);
  }
  return [...new Set(found)].slice(0, 8);
}
