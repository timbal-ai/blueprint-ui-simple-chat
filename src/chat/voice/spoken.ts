import type { ChatMessage } from "@timbal-ai/timbal-react";

import type { VoiceTurn } from "@/chat/voice/use-voice-call";

const PREFIX = "spoken-";

/** Whether a message of the thread was said on a call, by its id. */
export const isSpoken = (id: string | undefined) => Boolean(id?.startsWith(PREFIX));

/**
 * The conversation with a call's turns in it, each a message like any other: a
 * new turn goes at the end, one still being said is rewritten where it stands.
 * An agent's turn keeps its run, which is what makes the next typed message
 * carry on from the call. The same list comes back when nothing changed.
 */
export function withSpoken(messages: ChatMessage[], turns: readonly VoiceTurn[]): ChatMessage[] {
  let next = messages;
  for (const { id: turn, role, text, runId } of turns) {
    if (!text.trim()) continue;
    const id = `${PREFIX}${turn}`;
    const at = next.findIndex((message) => message.id === id);
    const said = next[at]?.content[0];
    if (said?.type === "text" && said.text === text && next[at].runId === runId) continue;
    const message: ChatMessage = { id, role: role === "user" ? "user" : "assistant", content: [{ type: "text", text }], ...(runId && { runId }) };
    next = at < 0 ? [...next, message] : next.map((held, index) => (index === at ? message : held));
  }
  return next;
}
