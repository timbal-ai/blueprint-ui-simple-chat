import { useThread, type ThreadWelcomeProps } from "@timbal-ai/timbal-react";

import { Suggestions } from "@/blocks/chat-thread/suggestions";

/**
 * The empty thread, as the platform's (`packages/chat/src/ui/chat-empty.tsx`):
 * one line at heading size in the regular weight, and the product's starter
 * prompts under it when it has any. No explanation: the composer below
 * already says what to do.
 */
export function Welcome({
  config,
  suggestions,
  showWelcomeSuggestions = true,
  Suggestions: SuggestionsSlot = Suggestions,
}: ThreadWelcomeProps) {
  const isEmpty = useThread((state) => state.messages.length === 0);
  if (!isEmpty) return null;

  return (
    <div className="aui-thread-welcome-root mx-auto my-auto flex w-full max-w-(--thread-max-width) grow flex-col items-center justify-center gap-6 px-4 text-center">
      {config?.icon}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-normal text-balance text-ink">{config?.heading ?? "Ask anything"}</h2>
        {config?.subheading ? <p className="text-pretty text-ink-secondary">{config.subheading}</p> : null}
      </div>
      {showWelcomeSuggestions ? <SuggestionsSlot suggestions={suggestions} /> : null}
    </div>
  );
}
