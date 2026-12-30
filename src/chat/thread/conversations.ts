import type { RunPreview } from "@timbal-ai/timbal-react";

/** A conversation's first line as its title: up to 60 characters. */
export function firstLine(text: string): string {
  const line = text.trim().split("\n")[0];
  return line.length > 60 ? `${line.slice(0, 57)}…` : line;
}

/**
 * Whether a row of the history is the conversation the thread holds. One started
 * here is known by the id its stream gave it; the list calls it by the
 * platform's own and carries the other as `idempotency_key`.
 */
export function isConversation(run: RunPreview, id: string | null): boolean {
  return id !== null && (String(run.id) === id || run.idempotency_key === id);
}
