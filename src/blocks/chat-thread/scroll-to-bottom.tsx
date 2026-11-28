import { ThreadPrimitive } from "@timbal-ai/timbal-react";

import { ArrowDown } from "@/ui/icons";
import { Button } from "@/ui/button";

/**
 * Jump to the latest message: the paper counterpart of the composer's send
 * button, shown only while the thread is scrolled away from its end.
 */
export function ScrollToBottom() {
  return (
    <ThreadPrimitive.ScrollToBottom asChild>
      <Button
        iconOnly
        round
        aria-label="Jump to latest"
        className="absolute -top-11 z-10 self-center text-ink-secondary disabled:invisible"
      >
        <ArrowDown className="size-[18px]" />
      </Button>
    </ThreadPrimitive.ScrollToBottom>
  );
}
