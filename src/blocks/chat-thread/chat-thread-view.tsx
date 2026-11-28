import { useMemo, type ReactNode } from "react";
import { Thread, type ThreadSuggestion } from "@timbal-ai/timbal-react";

import { ComposerSlotsContext } from "@/blocks/chat-thread/composer-slots";
import { chatArtifactRenderers, chatComponents } from "@/blocks/chat-thread/slots";
import { cn } from "@/lib/utils";

export interface ChatThreadViewProps {
  /** The empty thread's one line, and an optional second. */
  welcome?: { title?: string; description?: string };
  /** Starter prompts under the welcome. `prompt` is what gets sent when it is longer than the label. */
  suggestions?: ThreadSuggestion[];
  composerPlaceholder?: string;
  /** Beside the composer's attach button: a control that starts something other than a message. */
  composerActions?: ReactNode;
  /** Above the composer: what that control is doing, e.g. a live voice call. */
  composerBanner?: ReactNode;
  /** False hides the composer's attach button, where the thread takes no uploads. */
  attachments?: boolean;
  /** `panel` is the narrow form for a side sheet: full width, tighter padding. */
  variant?: "page" | "panel";
  className?: string;
}

/**
 * The runtime's `Thread` wearing this app's slots (welcome, composer, starter
 * prompts, chart artifacts). It needs a `TimbalRuntimeProvider` above it:
 * `ChatThread` and `AssistantPanel` each supply one.
 */
export function ChatThreadView({ welcome, suggestions, composerPlaceholder, composerActions, composerBanner, attachments, variant = "page", className }: ChatThreadViewProps) {
  const slots = useMemo(() => ({ actions: composerActions, banner: composerBanner, attachments }), [composerActions, composerBanner, attachments]);
  return (
    <ComposerSlotsContext.Provider value={slots}>
      <Thread
        variant={variant === "panel" ? "panel" : "default"}
        welcome={{ heading: welcome?.title, subheading: welcome?.description }}
        suggestions={suggestions}
        showWelcomeSuggestions
        composerPlaceholder={composerPlaceholder}
        components={chatComponents}
        artifacts={{ renderers: chatArtifactRenderers }}
        className={cn("min-h-0 flex-1", className)}
      />
    </ComposerSlotsContext.Provider>
  );
}
