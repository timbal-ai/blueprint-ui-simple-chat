import { useAuiState } from "@assistant-ui/react";

import { isSpoken } from "@/chat/voice/spoken";
import { words } from "@/house/locale";

/** Where a call begins in a conversation that was being typed: one quiet line over the first thing said. */
export function CallMark() {
  const begins = useAuiState(({ message, thread }) => isSpoken(message.id) && message.index > 0 && !isSpoken(thread.messages[message.index - 1]?.id));
  return begins ? <p className="pt-1 pb-3 text-center text-xs text-ink-tertiary">{words.chat.call}</p> : null;
}
