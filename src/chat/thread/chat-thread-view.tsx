import { useMemo, type ReactNode } from "react";
import { Thread, type ThreadSuggestion } from "@timbal-ai/timbal-react";

import { chatArtifactRenderers, chatComponents } from "@/chat/thread/slots";
import { ThreadContext, type ThreadContextValue } from "@/chat/thread/thread-context";
import { cn } from "@/lib/utils";

export interface ChatThreadViewProps extends ThreadContextValue {
  /** The empty thread's one line, an optional second, and a mark above them. */
  welcome?: { title?: string; description?: string; icon?: ReactNode };
  /** Starter prompts under the welcome. `prompt` is what gets sent when it is longer than the label. */
  suggestions?: ThreadSuggestion[];
  /** Show the starters in the empty thread. On unless a product turns it off (the copilot does: its empty state is the mark and one line). */
  showSuggestions?: boolean;
  /** The column the messages and the composer share, centred: a CSS width (`38rem`). Leave it out for the thread's own. */
  maxWidth?: string;
  composerPlaceholder?: string;
  /** `panel` is the narrow form for a side sheet: full width, tighter padding. */
  variant?: "page" | "panel";
  className?: string;
}

/**
 * The runtime's `Thread` drawn with base components (`slots.ts`). It
 * needs a `TimbalRuntimeProvider` above it: the copilot (`src/house/agent`)
 * supplies one.
 */
export function ChatThreadView({ welcome, suggestions, showSuggestions = true, maxWidth, composerPlaceholder, voice, dictate, mark, agentName, attachments, toolCalls, variant = "page", className }: ChatThreadViewProps) {
  const context = useMemo(() => ({ voice, dictate, mark, agentName, attachments, toolCalls }), [voice, dictate, mark, agentName, attachments, toolCalls]);
  return (
    <ThreadContext.Provider value={context}>
      <Thread
        variant={variant === "panel" ? "panel" : "default"}
        welcome={{ heading: welcome?.title, subheading: welcome?.description, icon: welcome?.icon }}
        suggestions={suggestions}
        showWelcomeSuggestions={showSuggestions}
        {...(maxWidth ? { maxWidth } : {})}
        composerPlaceholder={composerPlaceholder}
        components={chatComponents}
        artifacts={{ renderers: chatArtifactRenderers, override: true }}
        className={cn("min-h-0 flex-1", className)}
      />
    </ThreadContext.Provider>
  );
}
