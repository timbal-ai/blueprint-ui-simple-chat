export interface Message {
  id: string;
  speaker: string;
  role: "customer" | "staff" | "assistant" | "note";
  at?: string;
  text: string;
  attachments?: readonly { name: string; href: string }[];
}

export interface Conversation {
  id: string;
  subject: string;
  customer: string;
  channel: string;
  /** Chronological, including only notes visible to this reader. */
  messages: readonly Message[];
}

/** Literal matches, with offsets in the original text even when case folding changes length. */
export function matches(text: string, query: string) {
  const term = query.trim();
  if (!term) return [];
  const pattern = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu");
  return Array.from(text.matchAll(pattern), hit => ({ start: hit.index, end: hit.index + hit[0].length }));
}

export function results(threads: readonly Conversation[], query: string) {
  return threads.flatMap(thread => {
    const reversed = [...thread.messages].reverse();
    const message = query.trim() ? reversed.find(row => matches(row.text, query).length) : reversed[0];
    if (!message && query.trim() && ![thread.subject,thread.customer].some(text => matches(text,query).length)) return [];
    const row = message ?? reversed[0];
    const text = row?.text ?? "";
    const hit = matches(text,query)[0];
    const start = Math.max(0,(hit?.start ?? 0)-42);
    const end = Math.max(start+125,hit?.end ?? 0);
    return [{ thread, row, excerpt: `${start ? "…" : ""}${text.slice(start,end)}${end < text.length ? "…" : ""}` }];
  });
}

export function recordingPath(path: string) {
  if (!/^\/(?!\/)/.test(path) || /[\\\p{Cc}]/u.test(path)) return undefined;
  return path;
}

export function activeLine(lines: readonly { seconds: number }[], position: number) {
  for (let i = lines.length-1; i >= 0; i--) if (lines[i].seconds <= position) return i;
  return -1;
}
