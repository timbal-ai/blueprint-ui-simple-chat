/** A quote marks its first literal occurrence. Earlier requests take
 * precedence over later, overlapping ones, regardless of reading order. */
export function noteFragments(text: string, highlights: readonly string[]) {
  const spans: { start: number; end: number }[] = [];
  for (const phrase of highlights) {
    if (!phrase) continue;
    const start = text.indexOf(phrase);
    const end = start + phrase.length;
    if (start < 0 || spans.some((span) => start < span.end && end > span.start)) continue;
    spans.push({ start, end });
  }
  const parts: { start: number; text: string; marked: boolean }[] = [];
  let cursor = 0;
  for (const { start, end } of spans.sort((a, b) => a.start - b.start)) {
    if (cursor < start) parts.push({ start: cursor, text: text.slice(cursor, start), marked: false });
    parts.push({ start, text: text.slice(start, end), marked: true });
    cursor = end;
  }
  if (cursor < text.length) parts.push({ start: cursor, text: text.slice(cursor), marked: false });
  return parts;
}
