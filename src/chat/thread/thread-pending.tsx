import type { CSSProperties } from "react";
import { THREAD_DEFAULT_MAX_WIDTH } from "@timbal-ai/timbal-react";

import { PromptBox } from "@/chat/prompt-box";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/stacks/ui/skeleton";

export interface ThreadPendingProps {
  /** What a screen reader hears while it waits. */
  label?: string;
  /** A past conversation is on its way: a few quiet lines stand in for it. */
  lines?: boolean;
  composerPlaceholder?: string;
  variant?: "page" | "panel";
  className?: string;
}

/**
 * The thread before it is live: the agent is still being looked up, or a past
 * conversation is still loading. It is the thread's own frame with the
 * composer already in its place, inert, so the live thread lands on top of it
 * without anything moving. No fake conversation: an empty page reads calmer
 * than grey bubbles that are about to be replaced.
 */
export function ThreadPending({ label = words.chat.loading, lines = false, composerPlaceholder = words.chat.placeholder, variant = "page", className }: ThreadPendingProps) {
  const panel = variant === "panel";
  return (
    // The paddings are the runtime thread's own (viewport, then footer), so the composer does not move when it takes over.
    <div
      aria-busy="true"
      // The column's width is a variable the live thread sets on its own root.
      style={{ "--thread-max-width": panel ? "100%" : THREAD_DEFAULT_MAX_WIDTH } as CSSProperties}
      className={cn("flex min-h-0 flex-1 flex-col", panel ? "px-2 pt-2" : "px-4 pt-4", className)}
    >
      <span className="sr-only">{label}</span>
      {lines ? (
        <div className="mx-auto flex w-full max-w-(--thread-max-width) flex-col gap-2.5 px-2 py-4">
          <Skeleton width="60%" />
          <Skeleton width="80%" delay={0.1} />
          <Skeleton width="40%" delay={0.2} />
        </div>
      ) : null}
      <div className={cn("mt-auto w-full pt-2", panel ? "pb-2" : "pb-4 md:pb-6")}>
        <div inert aria-hidden className="mx-auto flex w-full max-w-(--thread-max-width) flex-col">
          <PromptBox placeholder={composerPlaceholder} />
        </div>
      </div>
    </div>
  );
}
