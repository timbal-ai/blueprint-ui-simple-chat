import { ThreadPrimitive } from "@timbal-ai/timbal-react";

import { IconButton } from "@/stacks/ui/icon-button";
import { ArrowDown } from "@/house/icons";
import { words } from "@/house/locale";

/** Jump to the latest message: a round button floating over the thread, shown only while it is scrolled away from its end. */
export function ScrollToBottom() {
  return (
    <ThreadPrimitive.ScrollToBottom asChild>
      <IconButton variant="outline" size="sm" aria-label={words.chat.latest} className="absolute -top-11 z-10 self-center disabled:invisible">
        <ArrowDown />
      </IconButton>
    </ThreadPrimitive.ScrollToBottom>
  );
}
