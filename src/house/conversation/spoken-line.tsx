import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";

export interface SpokenLineProps {
  speaker: string;
  /** The speaker has just changed: the face and the name are said once a turn, not once a line. */
  first: boolean;
  /** When it was said, in the call's own time. */
  at?: string;
  current?: boolean;
  /** Take the audio there. Without it the line is only read. */
  onOpen?: () => void;
  children: ReactNode;
  /** What happened at this point. */
  after?: ReactNode;
}

/** One line of what was said. Turns follow one another on the same paper: a call is a conversation, not a list of cards. */
export function SpokenLine({ speaker, first, at, current, onOpen, children, after }: SpokenLineProps) {
  const said = (
    <>
      <span className="min-w-0 flex-1 text-sm whitespace-pre-wrap wrap-anywhere">{children}</span>
      {at ? <span className={cn("shrink-0 pt-0.5 text-xs tabular-nums", current ? "text-brand-ink" : "text-ink-tertiary")}>{at}</span> : null}
    </>
  );
  const line = "flex w-full min-w-0 items-start gap-4 rounded-lg px-2 py-1 text-left";
  return (
    <div className={cn("flex min-w-0 gap-2", first && "pt-3 first:pt-0")}>
      <span aria-hidden className="w-7 shrink-0">{first ? <Avatar name={speaker} size="sm" /> : null}</span>
      {/* The line's own face runs past the column, so its hour ends where the rest of the column does. */}
      <div className="-mr-2 min-w-0 flex-1">
        {first ? <p className="px-2 font-medium">{speaker}</p> : null}
        {onOpen ? (
          <button type="button" aria-current={current ? "true" : undefined} onClick={onOpen} className={cn(line, "outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-current:bg-surface-sunken max-sm:min-h-11")}>{said}</button>
        ) : (
          <div aria-current={current ? "true" : undefined} className={line}>{said}</div>
        )}
        {after ? <div className="flex flex-wrap gap-x-3 gap-y-1 px-2 pb-1">{after}</div> : null}
      </div>
    </div>
  );
}
