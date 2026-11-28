import type { RunPreview } from "@timbal-ai/timbal-react";

/**
 * A title for a conversation. The list endpoint returns thread roots without
 * aggregates, so this reads what the row carries (`title`, `input.prompt`, a
 * string `input`) and falls back to the date.
 */
export function conversationLabel(run: RunPreview): string {
  const { title, input } = run;
  if (typeof title === "string" && title.trim()) return title.trim();
  if (typeof input === "string" && input.trim()) return firstLine(input);
  if (input && typeof input === "object") {
    const record = input as Record<string, unknown>;
    const prompt = record.prompt ?? record.text;
    if (typeof prompt === "string" && prompt.trim()) return firstLine(prompt);
  }
  return run.created_at
    ? `Chat · ${new Date(run.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
    : "Conversation";
}

export function firstLine(text: string): string {
  const line = text.trim().split("\n")[0];
  return line.length > 60 ? `${line.slice(0, 57)}…` : line;
}
