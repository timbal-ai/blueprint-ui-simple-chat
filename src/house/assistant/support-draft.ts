/** Offsets are half-open UTF-16 ranges supplied by the author of this exact text. */
export interface DraftFact {
  start: number;
  end: number;
  source: string;
}
export interface SupportDraft {
  text: string;
  facts?: readonly DraftFact[];
}

export function draftParts({ text, facts = [] }: SupportDraft) {
  const parts: { text: string; source?: string }[] = [];
  let cursor = 0;
  for (const { start, end, source } of [...facts].sort((a, b) => a.start - b.start)) {
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < cursor ||
      end <= start ||
      end > text.length ||
      !source.trim()
    )
      continue;
    if (start > cursor) parts.push({ text: text.slice(cursor, start) });
    parts.push({ text: text.slice(start, end), source });
    cursor = end;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor) });
  return parts;
}

/** An edit invalidates the facts it touches, never transferring a citation to new words. */
export function editDraft(draft: SupportDraft, text: string): SupportDraft {
  const previous = draft.text;
  let start = 0;
  while (start < previous.length && previous[start] === text[start]) start++;
  let end = previous.length;
  const delta = text.length - previous.length;
  while (end > start && end + delta > start && previous[end - 1] === text[end + delta - 1]) end--;
  return {
    text,
    facts: draft.facts?.flatMap((f) =>
      f.end <= start ? [f] : f.start >= end ? [{ ...f, start: f.start + delta, end: f.end + delta }] : [],
    ),
  };
}
