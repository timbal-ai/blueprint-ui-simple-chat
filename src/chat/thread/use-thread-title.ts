import { useTimbalRuntime } from "@timbal-ai/timbal-react";

import { firstLine } from "@/chat/thread/conversations";

/**
 * The title of the conversation the runtime holds: its first message, cut to a
 * line. Null while the thread is empty. Needs a `TimbalRuntimeProvider` above.
 */
export function useThreadTitle(): string | null {
  const { messages } = useTimbalRuntime();
  const first = messages.find((message) => message.role === "user");
  const text = first?.content.find((part) => part.type === "text");
  return text && "text" in text && text.text.trim() ? firstLine(text.text) : null;
}
