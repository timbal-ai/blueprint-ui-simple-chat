import { readFileSync } from "node:fs";

/** A face that is a card: its paper and its corner on the piece's own outer element, or a class of the kit that draws both. */
const FACE = /\b(?:chart-card|choice-card|window-card)\b|(?=[^>]*\bbg-card\b)[^>]*\brounded-(?:\(--r-card\)|2xl|3xl)/;
/** A piece whose title stands over its card: `AmountBreakdown`. */
const UNDER_TITLE = /^\s*<h[23]\b[\s\S]*?<\/h[23]>\s*(<(?:div|dl|ul)\b(?:[^>]|=>)*>)/;
/** What takes its card away: the piece is the page, or is told it stands on somebody else's paper. */
const BARE = /\s(?:page|bare|plain|flat|embedded)(?=[\s>/]|=\{true)|\svariant="flat"/;
/** Fields: they are written in, on any paper. */
const FIELDS = new Set(["PromptInput"]);

/** Each component of a file, with the outer elements it can return. */
function pieces(path) {
  const code = readFileSync(path, "utf8");
  const starts = [...code.matchAll(/^(export )?(?:default )?function ([A-Z]\w*)/gm)];
  return starts.map((start, index) => {
    const body = code.slice(start.index, starts[index + 1]?.index);
    const roots = [...body.matchAll(/^ {2}return\s*\(?\s*(?:\/\/[^\n]*\n\s*)*(<([A-Za-z.]+)(?:[^>]|=>)*>)/gm)].map((root) => ({ tag: root[1], name: root[2], under: UNDER_TITLE.exec(body.slice(root.index + root[0].length))?.[1] ?? "" }));
    return { path, name: start[2], shared: Boolean(start[1]), roots };
  });
}

/**
 * The names of the kit's pieces that are a card by themselves, read from their code, so a new one counts from its first
 * day. One that only wraps another is a card when the other is.
 */
export function ownCards(paths) {
  const all = paths.filter((path) => !/icons\.tsx$/.test(path)).flatMap(pieces);
  const cards = new Set(all.filter((piece) => piece.roots.some((root) => FACE.test(root.tag) || FACE.test(root.under))));
  const found = (name, path) => all.find((piece) => piece.name === name && piece.path === path) ?? all.find((piece) => piece.name === name && piece.shared);
  for (let grew = true; grew;) {
    grew = false;
    for (const piece of all) {
      if (cards.has(piece) || !piece.roots.length) continue;
      if (piece.roots.every((root) => cards.has(found(root.name, piece.path)) && !BARE.test(root.tag))) grew = Boolean(cards.add(piece));
    }
  }
  return new Set([...cards].filter((piece) => piece.shared && !FIELDS.has(piece.name)).map((piece) => piece.name));
}

/** The first card of the kit framed in a `Panel` or in a `StartTurn` in this code: `{ index, name, frame }`, or null. A piece of the product's own may share a name with one of the kit's. */
export function cardInPanel(code, cards) {
  const brought = new Set([...code.matchAll(/import\s*\{([^}]*)\}\s*from\s*"@\/(?:house|stacks)\//g)].flatMap((row) => row[1].split(",").map((name) => name.trim().split(/\s+as\s+/).at(-1))));
  for (const panel of code.matchAll(/<(Panel|StartTurn)\b/g)) {
    const end = code.indexOf(`</${panel[1]}>`, panel.index);
    if (end < 0) continue;
    const from = panel.index + panel[0].length;
    for (const piece of code.slice(from, end).matchAll(/<([A-Z]\w*)((?:[^>]|=>)*)>/g)) {
      if (brought.has(piece[1]) && cards.has(piece[1]) && !BARE.test(piece[2])) return { index: from + piece.index, name: piece[1], frame: panel[1] };
    }
  }
  return null;
}
