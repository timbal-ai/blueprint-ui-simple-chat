import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";
import type { Tone } from "@/ui/tone";

/**
 * A status or a count beside the thing it describes (timbal-platform
 * `packages/chat/src/ui/badge.tsx`): 22px, an 8px cut, caption type at 500 on
 * the tone's tint. `dot` adds the tone's 6px status dot. Sentence case, one or
 * two words.
 */
function Badge({
  tone = "neutral",
  dot = false,
  className,
  children,
  ...props
}: ComponentProps<"span"> & { tone?: Tone; dot?: boolean }) {
  return (
    <span
      {...props}
      data-slot="badge"
      data-tone={tone}
      className={cn(
        "inline-flex h-5.5 shrink-0 items-center gap-1.5 rounded-md bg-tone-bg px-2 text-xs font-medium whitespace-nowrap text-tone-fg",
        className,
      )}
    >
      {dot ? <span aria-hidden className="size-1.5 rounded-full bg-tone-dot" /> : null}
      {children}
    </span>
  );
}

export { Badge };
