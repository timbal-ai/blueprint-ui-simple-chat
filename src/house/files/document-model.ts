/** UTF-16 offsets in the exact version passed to the editor. End is exclusive. */
export interface Redaction {
  start: number;
  end: number;
  replacement: string;
  label?: string;
  required?: boolean;
}

export function redactedText(text: string, ranges: readonly Redaction[]) {
  let offset = 0;
  let result = "";
  for (const { start, end, replacement } of [...ranges].sort((a, b) => a.start - b.start)) {
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < offset ||
      end <= start ||
      end > text.length ||
      !replacement.trim()
    )
      return null;
    if (/[\uDC00-\uDFFF]/.test(text.charAt(start)) || /[\uDC00-\uDFFF]/.test(text.charAt(end))) return null;
    result += text.slice(offset, start) + replacement;
    offset = end;
  }
  return result + text.slice(offset);
}

export interface ParagraphCopies {
  id: string;
  authors?: Partial<Record<Side, string>>;
  base: string;
  local: string;
  remote: string;
}
export type Side = "local" | "remote";

export function mergeParagraphs(rows: readonly ParagraphCopies[], choices: ReadonlyMap<string, Side>) {
  return rows.map((row) => {
    const conflict = row.local !== row.remote && row.local !== row.base && row.remote !== row.base;
    const side = conflict ? choices.get(row.id) : row.local === row.base ? "remote" : "local";
    return { id: row.id, conflict, side, text: side ? row[side] : row.base };
  });
}

export function toggle<T>(items: T[], value: T) {
  return items.includes(value) ? items.filter((item) => item !== value) : [...items, value];
}

export function characters(text: string) {
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)).length;
}

/** Show one changed passage without breaking a word or a surrogate pair. */
export function changedPassage(base: string, next: string) {
  const a = base.match(/\s+|[^\s]+/gu) ?? [];
  const b = next.match(/\s+|[^\s]+/gu) ?? [];
  let first = 0,
    tail = 0;
  const end = Math.min(a.length, b.length);
  while (first < end && a[first] === b[first]) first++;
  while (first + tail < end && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
  return {
    before: b.slice(0, first).join(""),
    removed: a.slice(first, a.length - tail).join(""),
    added: b.slice(first, b.length - tail).join(""),
    after: b.slice(b.length - tail).join(""),
  };
}
