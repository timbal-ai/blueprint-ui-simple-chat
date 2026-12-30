import { ThreadPrimitive } from "@timbal-ai/timbal-react";

import { IconButton } from "@/stacks/ui/icon-button";
import { ArrowDown } from "@/house/icons";
import { words } from "@/house/locale";

/**
 * Jump to the latest message: a round button floating over the thread, solid so
 * no line reads through it, shown only while it is scrolled away from its end.
 * The box floats, not the button: the base's own `relative` wins over a class,
 * and in the flow it held an empty band over the composer.
 */
export function ScrollToBottom() {
  return (
    <div className="absolute -top-10 z-10 self-center">
      <ThreadPrimitive.ScrollToBottom asChild>
        <IconButton variant="outline" size="sm" aria-label={words.chat.latest} className="round-action disabled:invisible">
          <ArrowDown />
        </IconButton>
      </ThreadPrimitive.ScrollToBottom>
    </div>
  );
}
